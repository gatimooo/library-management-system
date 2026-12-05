import { Module } from '@nestjs/common';
import { BookingsController } from './bookings.controller';
import { SpacesController } from './spaces.controller';
import { BookingsService } from './bookings.service';

@Module({
  controllers: [BookingsController, SpacesController],
  providers: [BookingsService],
  exports: [BookingsService],
})
export class BookingsModule {}
