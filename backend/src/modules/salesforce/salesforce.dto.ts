import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { Type } from 'class-transformer';

export class RunSoqlQueryDto {
  @ApiProperty({
    example: 'SELECT Id, Name, Industry FROM Account LIMIT 10',
    description: 'Restricted read-only SOQL SELECT query.',
  })
  @IsString()
  @MinLength(10)
  @MaxLength(1000)
  query!: string;
}

export class AuditLogQueryDto {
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

export class OAuthCallbackQueryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  code?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  state?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  error?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  error_description?: string;
}

export class SalesforceConfigResponseDto {
  @ApiProperty()
  configured!: boolean;

  @ApiProperty()
  missingEnvVars!: string[];

  @ApiProperty()
  loginUrl!: string;

  @ApiProperty()
  apiVersion!: string;

  @ApiProperty({ type: [String] })
  approvedScopes!: string[];

  @ApiPropertyOptional()
  redirectUri!: string | null;

  @ApiProperty({
    description:
      'Explicitly documents that ordinary REST APIs do not execute arbitrary Apex source.',
  })
  apexExecutionSupported!: false;

  @ApiProperty()
  approvedOperations!: ReadonlyArray<{
    id: string;
    method: 'GET' | 'POST';
    path: string;
    description: string;
    readOnly: true;
  }>;
}

export class SalesforceConnectResponseDto {
  @ApiProperty()
  authorizationUrl!: string;

  @ApiProperty()
  expiresAt!: string;
}

export class SalesforceConnectionSummaryDto {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  orgId!: string;

  @ApiProperty()
  sfUserId!: string;

  @ApiProperty()
  sfUsername!: string;

  @ApiProperty()
  displayName!: string;

  @ApiProperty()
  instanceUrl!: string;

  @ApiProperty()
  loginUrl!: string;

  @ApiProperty({ type: [String] })
  scopes!: string[];

  @ApiProperty({ enum: ['CONNECTED', 'REVOKED', 'ERROR'] })
  status!: 'CONNECTED' | 'REVOKED' | 'ERROR';

  @ApiProperty()
  connectedAt!: string;

  @ApiPropertyOptional()
  lastUsedAt!: string | null;

  @ApiPropertyOptional()
  revokedAt!: string | null;

  @ApiPropertyOptional()
  lastError!: string | null;
}

export class SalesforceStatusResponseDto {
  @ApiProperty()
  configured!: boolean;

  @ApiProperty()
  connected!: boolean;

  @ApiPropertyOptional({ type: SalesforceConnectionSummaryDto, nullable: true })
  connection!: SalesforceConnectionSummaryDto | null;
}
