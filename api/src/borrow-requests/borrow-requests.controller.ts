import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import { BorrowRequestsService } from './borrow-requests.service';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto';
import { UpdateBorrowRequestDto } from './dto/update-borrow-request.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';

type AuthedRequest = { user: { userId: number; role: string } };

@Controller('borrow-requests')
export class BorrowRequestsController {
  constructor(private borrowRequestsService: BorrowRequestsService) {}

  // Patron: create a request
  @Post()
  @UseGuards(JwtAuthGuard)
  create(@Req() req: AuthedRequest, @Body() dto: CreateBorrowRequestDto) {
    return this.borrowRequestsService.create(req.user.userId, dto);
  }

  // Librarian only: list every borrow request (optionally ?status=OVERDUE)
  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('LIBRARIAN')
  findAll(@Query('status') status?: string) {
    return this.borrowRequestsService.findAll(status);
  }

  // Patron: list my own requests
  @Get('mine')
  @UseGuards(JwtAuthGuard)
  findMine(@Req() req: AuthedRequest) {
    return this.borrowRequestsService.findMine(req.user.userId);
  }

  // Patron: cancel my own request
  @Patch(':id/cancel')
  @UseGuards(JwtAuthGuard)
  cancel(@Param('id', ParseIntPipe) id: number, @Req() req: AuthedRequest) {
    return this.borrowRequestsService.cancel(id, req.user.userId);
  }

  // Librarian only: update status (fine is computed on the server when returned)
  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('LIBRARIAN')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateBorrowRequestDto,
  ) {
    return this.borrowRequestsService.updateStatus(id, dto);
  }
}
