import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Query,
  UseGuards,
} from '@nestjs/common';
import { BorrowRequestsService } from '../borrow-requests/borrow-requests.service';
import { UpdateBorrowRequestDto } from '../borrow-requests/dto/update-borrow-request.dto';
import { BookingsService } from '../bookings/bookings.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('LIBRARIAN')
export class AdminController {
  constructor(
    private borrowRequestsService: BorrowRequestsService,
    private bookingsService: BookingsService,
  ) {}

  @Get('borrow-requests')
  findBorrowRequests(@Query('status') status?: string) {
    return this.borrowRequestsService.findAll(status);
  }

  @Patch('borrow-requests/:id')
  updateBorrowRequest(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateBorrowRequestDto,
  ) {
    return this.borrowRequestsService.updateStatus(id, dto);
  }

  @Get('bookings')
  findBookings() {
    return this.bookingsService.findAll();
  }
}
