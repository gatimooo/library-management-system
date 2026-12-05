import { IsEnum } from 'class-validator';
import { BorrowStatus } from '@prisma/client';

// Only `status` is accepted. A client-sent fineAmount is stripped by
// ValidationPipe({ whitelist: true }) and the fine is computed on the server.
export class UpdateBorrowRequestDto {
  @IsEnum(BorrowStatus)
  status!: BorrowStatus;
}
