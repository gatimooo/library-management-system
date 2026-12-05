import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateBookingDto } from './dto/create-booking.dto';

@Injectable()
export class BookingsService {
  constructor(private prisma: PrismaService) {}

  findSpaces() {
    return this.prisma.space.findMany({ orderBy: { id: 'asc' } });
  }

  async create(userId: number, dto: CreateBookingDto) {
    const date = this.parseDate(dto.date);

    // "HH:mm" strings with zero padding compare correctly as plain strings
    if (dto.endTime <= dto.startTime) {
      throw new BadRequestException('End time must be after start time');
    }
    if (dto.date < new Date().toISOString().slice(0, 10)) {
      throw new BadRequestException('You cannot book a date in the past');
    }

    const space = await this.prisma.space.findUnique({ where: { id: dto.spaceId } });
    if (!space) throw new NotFoundException(`Space ${dto.spaceId} not found`);

    // Two ranges overlap when the existing one starts before the new one ends
    // AND ends after the new one starts.
    const conflict = await this.prisma.booking.findFirst({
      where: {
        spaceId: dto.spaceId,
        date,
        status: 'CONFIRMED',
        startTime: { lt: dto.endTime },
        endTime: { gt: dto.startTime },
      },
    });
    if (conflict) {
      throw new ConflictException('This space is already booked for that time');
    }

    try {
      return await this.prisma.booking.create({
        data: {
          userId, // always from the JWT, never from the request body
          spaceId: dto.spaceId,
          date,
          startTime: dto.startTime,
          endTime: dto.endTime,
        },
        include: { space: true },
      });
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2003') {
        throw new UnauthorizedException('Your session is no longer valid. Please log in again.');
      }
      throw e;
    }
  }

  findMine(userId: number) {
    return this.prisma.booking.findMany({
      where: { userId },
      include: { space: true },
      orderBy: [{ date: 'desc' }, { startTime: 'asc' }],
    });
  }

  findAll() {
    return this.prisma.booking.findMany({
      include: {
        space: true,
        user: { select: { id: true, name: true, email: true } },
      },
      orderBy: [{ date: 'desc' }, { startTime: 'asc' }],
    });
  }

  // The owner or a librarian may cancel. Cancelled bookings free up the slot.
  async cancel(id: number, user: { userId: number; role: string }) {
    const booking = await this.prisma.booking.findUnique({ where: { id } });
    if (!booking || (booking.userId !== user.userId && user.role !== 'LIBRARIAN')) {
      throw new NotFoundException(`Booking ${id} not found`);
    }
    if (booking.status === 'CANCELLED') {
      throw new ConflictException('This booking is already cancelled');
    }
    return this.prisma.booking.update({
      where: { id },
      data: { status: 'CANCELLED' },
      include: { space: true },
    });
  }

  private parseDate(value: string): Date {
    const date = new Date(`${value}T00:00:00.000Z`);
    // the round trip rejects impossible dates such as 2026-02-30
    if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== value) {
      throw new BadRequestException('date is not a valid calendar date');
    }
    return date;
  }
}
