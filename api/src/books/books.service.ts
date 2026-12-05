import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookDto } from './dto/create-book.dto';
import { UpdateBookDto } from './dto/update-book.dto';

@Injectable()
export class BooksService {
  constructor(private prisma: PrismaService) {}

  async findAll(genreId?: string, search?: string, page?: string, limit?: string, sortBy?: string) {
    const pageNum = Math.max(1, Number(page) || 1);
    const take = Math.min(100, Math.max(1, Number(limit) || 10));
    const skip = (pageNum - 1) * take;

    const orderBy: Prisma.BookOrderByWithRelationInput[] =
      sortBy === 'author'
        ? [{ author: 'asc' }, { title: 'asc' }]
        : [{ title: 'asc' }];

    const where: Prisma.BookWhereInput = {
      ...(genreId && { genreId: Number(genreId) }),
      ...(search && {
        OR: [
          { title: { contains: search, mode: 'insensitive' } },
          { author: { contains: search, mode: 'insensitive' } },
        ],
      }),
    };

    const [data, total] = await this.prisma.$transaction([
      this.prisma.book.findMany({
        where,
        include: { genre: true },
        orderBy,
        skip,
        take,
      }),
      this.prisma.book.count({ where }),
    ]);

    return {
      data,
      meta: { total, page: pageNum, limit: take, totalPages: Math.ceil(total / take) },
    };
  }

  async findOne(id: number) {
    const book = await this.prisma.book.findUnique({
      where: { id },
      include: { genre: true },
    });
    if (!book) throw new NotFoundException(`Book ${id} not found`);
    return book;
  }

  async create(dto: CreateBookDto) {
    try {
      return await this.prisma.book.create({
        data: { ...dto, copiesAvailable: dto.totalCopies },
        include: { genre: true },
      });
    } catch (e) {
      this.handlePrismaError(e);
    }
  }

  async update(id: number, dto: UpdateBookDto) {
    const book = await this.findOne(id);
    // keep copiesAvailable in step if totalCopies changes
    const adjust =
      dto.totalCopies !== undefined
        ? {
            copiesAvailable: Math.max(
              0,
              book.copiesAvailable + dto.totalCopies - book.totalCopies,
            ),
          }
        : {};
    try {
      return await this.prisma.book.update({
        where: { id },
        data: { ...dto, ...adjust },
        include: { genre: true },
      });
    } catch (e) {
      this.handlePrismaError(e);
    }
  }

  async remove(id: number) {
    await this.findOne(id);
    try {
      return await this.prisma.book.delete({ where: { id } });
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2003') {
        throw new ConflictException('This book has borrow requests and cannot be deleted');
      }
      throw e;
    }
  }

  private handlePrismaError(e: unknown): never {
    if (e instanceof Prisma.PrismaClientKnownRequestError) {
      if (e.code === 'P2002')
        throw new ConflictException('A book with this ISBN already exists');
      if (e.code === 'P2003')
        throw new BadRequestException('genreId does not match an existing genre');
    }
    throw e;
  }
}
