import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { BorrowStatus, Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';
import { UpdateBorrowRequestDto } from './dto/update-borrow-request.dto';
import { calculateFine } from './fine-calculator';

const LOAN_DAYS = 14;
const MS_PER_DAY = 24 * 60 * 60 * 1000;

const ACTIVE_STATUSES: BorrowStatus[] = [
  'REQUESTED',
  'APPROVED',
  'BORROWED',
  'OVERDUE',
];

// Which status may follow which. Anything else is rejected with 409.
const ALLOWED_TRANSITIONS: Record<BorrowStatus, BorrowStatus[]> = {
  REQUESTED: ['APPROVED', 'CANCELLED'],
  APPROVED: ['BORROWED', 'CANCELLED'],
  BORROWED: ['RETURNED', 'OVERDUE'],
  OVERDUE: ['RETURNED'],
  RETURNED: [],
  CANCELLED: [],
};

@Injectable()
export class BorrowRequestsService {
  constructor(private prisma: PrismaService) {}

  async create(userId: number, dto: CreateBorrowRequestDto) {
    const book = await this.prisma.book.findUnique({ where: { id: dto.bookId } });
    if (!book) throw new NotFoundException(`Book ${dto.bookId} not found`);
    if (book.copiesAvailable < 1) {
      throw new ConflictException('No copies of this book are available right now');
    }

    const existing = await this.prisma.borrowRequest.findFirst({
      where: { userId, bookId: book.id, status: { in: ACTIVE_STATUSES } },
    });
    if (existing) {
      throw new ConflictException('You already have an active request for this book');
    }

    try {
      return await this.prisma.borrowRequest.create({
        data: {
          userId,
          bookId: book.id,
          // snapshot the book details at the moment of the request
          bookTitle: book.title,
          bookAuthor: book.author,
        },
      });
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2003') {
        // the token's user no longer exists (e.g. after the database was re-seeded)
        throw new UnauthorizedException('Your session is no longer valid. Please log in again.');
      }
      throw e;
    }
  }

  async findMine(userId: number) {
    await this.syncOverdue();
    return this.prisma.borrowRequest.findMany({
      where: { userId },
      orderBy: { requestDate: 'desc' },
    });
  }

  async findAll(status?: string) {
    if (status && !Object.values(BorrowStatus).includes(status as BorrowStatus)) {
      throw new BadRequestException(
        `status must be one of: ${Object.values(BorrowStatus).join(', ')}`,
      );
    }
    await this.syncOverdue();
    return this.prisma.borrowRequest.findMany({
      where: status ? { status: status as BorrowStatus } : {},
      include: { user: { select: { id: true, name: true, email: true } } },
      orderBy: { requestDate: 'desc' },
    });
  }

  async updateStatus(id: number, dto: UpdateBorrowRequestDto) {
    const request = await this.prisma.borrowRequest.findUnique({ where: { id } });
    if (!request) throw new NotFoundException(`Borrow request ${id} not found`);

    if (!ALLOWED_TRANSITIONS[request.status].includes(dto.status)) {
      throw new ConflictException(
        `Cannot change a ${request.status} request to ${dto.status}`,
      );
    }

    const now = new Date();

    if (dto.status === 'BORROWED') {
      const dueDate = new Date(now.getTime() + LOAN_DAYS * MS_PER_DAY);
      return this.prisma.$transaction(async (tx) => {
        // take a copy off the shelf, but only if one is actually available
        const reserved = await tx.book.updateMany({
          where: { id: request.bookId, copiesAvailable: { gt: 0 } },
          data: { copiesAvailable: { decrement: 1 } },
        });
        if (reserved.count === 0) {
          throw new ConflictException('No copies of this book are available to lend');
        }
        return tx.borrowRequest.update({
          where: { id },
          data: { status: 'BORROWED', dueDate },
        });
      });
    }

    if (dto.status === 'RETURNED') {
      // The fine is always computed here from the stored dueDate and the
      // server clock, never taken from the request body.
      const fineAmount = request.dueDate ? calculateFine(request.dueDate, now) : 0;
      return this.prisma.$transaction(async (tx) => {
        await tx.book.update({
          where: { id: request.bookId },
          data: { copiesAvailable: { increment: 1 } },
        });
        return tx.borrowRequest.update({
          where: { id },
          data: { status: 'RETURNED', returnDate: now, fineAmount },
        });
      });
    }

    return this.prisma.borrowRequest.update({
      where: { id },
      data: { status: dto.status },
    });
  }

  // A patron cancelling their own request
  async cancel(id: number, userId: number) {
    const request = await this.prisma.borrowRequest.findUnique({ where: { id } });
    if (!request || request.userId !== userId) {
      throw new NotFoundException(`Borrow request ${id} not found`);
    }
    if (!ALLOWED_TRANSITIONS[request.status].includes('CANCELLED')) {
      throw new ConflictException(`A ${request.status} request cannot be cancelled`);
    }
    return this.prisma.borrowRequest.update({
      where: { id },
      data: { status: 'CANCELLED' },
    });
  }

  // Anything still BORROWED after its due date is OVERDUE (no cron job needed)
  private syncOverdue() {
    return this.prisma.borrowRequest.updateMany({
      where: { status: 'BORROWED', dueDate: { lt: new Date() } },
      data: { status: 'OVERDUE' },
    });
  }
}
