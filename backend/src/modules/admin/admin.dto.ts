import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { CmsContentType, CmsWorkflowStatus } from '@prisma/client';
import { Type } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsObject,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export class ListCmsItemsQueryDto {
  @ApiPropertyOptional({ enum: CmsContentType })
  @IsOptional()
  @IsEnum(CmsContentType)
  type?: CmsContentType;

  @ApiPropertyOptional({ enum: CmsWorkflowStatus })
  @IsOptional()
  @IsEnum(CmsWorkflowStatus)
  status?: CmsWorkflowStatus;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(100)
  search?: string;
}

export class CreateCmsItemDto {
  @ApiProperty({ enum: CmsContentType })
  @IsEnum(CmsContentType)
  type!: CmsContentType;

  @ApiProperty({ example: 'batch-apex-deep-dive' })
  @IsString()
  @MinLength(3)
  @MaxLength(100)
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
    message: 'Slug must be lowercase kebab-case (letters, numbers, hyphens).',
  })
  slug!: string;

  @ApiProperty()
  @IsString()
  @MinLength(3)
  @MaxLength(160)
  title!: string;

  @ApiProperty()
  @IsString()
  @MinLength(5)
  @MaxLength(500)
  summary!: string;

  @ApiPropertyOptional({ type: Object })
  @IsOptional()
  @IsObject()
  body?: Record<string, unknown>;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(200)
  changeNote?: string;
}

export class UpdateCmsItemDto {
  @ApiProperty()
  @IsString()
  @MinLength(3)
  @MaxLength(160)
  title!: string;

  @ApiProperty()
  @IsString()
  @MinLength(5)
  @MaxLength(500)
  summary!: string;

  @ApiPropertyOptional({ type: Object })
  @IsOptional()
  @IsObject()
  body?: Record<string, unknown>;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(200)
  changeNote?: string;
}

export class TransitionCmsStatusDto {
  @ApiProperty({ enum: CmsWorkflowStatus })
  @IsEnum(CmsWorkflowStatus)
  status!: CmsWorkflowStatus;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(200)
  note?: string;
}

export class AdminAuditQueryDto {
  @ApiPropertyOptional({ default: 1, minimum: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page?: number;

  @ApiPropertyOptional({ default: 20, minimum: 1, maximum: 50 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  limit?: number;
}
