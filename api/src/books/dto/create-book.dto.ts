import { IsInt, IsNotEmpty, IsOptional, IsString, Min } from 'class-validator';

export class CreateBookDto {
  @IsString() @IsNotEmpty() title!: string;
  @IsString() @IsNotEmpty() author!: string;
  @IsString() @IsNotEmpty() isbn!: string;
  @IsOptional() @IsString() coverImage?: string;
  @IsOptional() @IsInt() publishedYear?: number;
  @IsInt() @Min(1) totalCopies!: number;
  @IsInt() genreId!: number;
}
