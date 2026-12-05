import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { BookingsService } from './bookings.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

type AuthedRequest = { user: { userId: number; role: string } };

@Controller('bookings')
export class BookingsController {
  constructor(private bookingsService: BookingsService) {}

  // Patron: create a booking (conflict check happens in the service)
  @Post()
  @UseGuards(JwtAuthGuard)
  create(@Req() req: AuthedRequest, @Body() dto: CreateBookingDto) {
    return this.bookingsService.create(req.user.userId, dto);
  }

  // Librarian only: list every booking
  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('LIBRARIAN')
  findAll() {
    return this.bookingsService.findAll();
  }

  // Patron: list my own bookings
  @Get('mine')
  @UseGuards(JwtAuthGuard)
  findMine(@Req() req: AuthedRequest) {
    return this.bookingsService.findMine(req.user.userId);
  }

  // Owner or librarian: cancel a booking
  @Patch(':id/cancel')
  @UseGuards(JwtAuthGuard)
  cancel(@Param('id', ParseIntPipe) id: number, @Req() req: AuthedRequest) {
    return this.bookingsService.cancel(id, req.user);
  }
}
