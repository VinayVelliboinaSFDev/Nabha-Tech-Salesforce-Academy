import { ProgressStatus } from '@prisma/client';
import { IsEnum, IsInt, IsOptional, IsString, MaxLength, Min } from 'class-validator';

export class UpsertProgressDto {
  @IsEnum(ProgressStatus)
  status!: ProgressStatus;

  @IsOptional()
  @IsInt()
  @Min(1)
  lastStep?: number;
}

export class UpsertNoteDto {
  @IsString()
  @MaxLength(5000)
  content!: string;
}
