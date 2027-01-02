import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  Equals,
  IsBoolean,
  IsIn,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { Type } from 'class-transformer';

export class ExecuteAnonymousApexDto {
  @ApiProperty({
    example: "System.debug('Hello from Nabha Tech!');",
    description: 'Anonymous Apex snippet to execute live inside the connected Salesforce org.',
  })
  @IsString()
  @MinLength(1)
  @MaxLength(20000)
  code!: string;

  @ApiProperty({
    example: true,
    description: 'Explicit user confirmation acknowledging live execution inside the connected Salesforce org.',
  })
  @IsBoolean()
  @Equals(true)
  confirmLiveExecution!: true;
}

export class DeployApexClassDto {
  @ApiProperty({
    example: 'HelloWorldService',
    description: 'Valid Salesforce Apex class API name.',
  })
  @IsString()
  @MinLength(1)
  @MaxLength(40)
  name!: string;

  @ApiProperty({
    description: 'Full Apex class source body.',
  })
  @IsString()
  @MinLength(1)
  @MaxLength(100000)
  body!: string;

  @ApiPropertyOptional({
    description: 'Existing ApexClass Id to update via Tooling MetadataContainer. Omit to create a new class.',
  })
  @IsOptional()
  @IsString()
  classId?: string;

  @ApiPropertyOptional({ example: 62.0 })
  @IsOptional()
  @IsNumber()
  @Min(20)
  @Max(70)
  apiVersion?: number;

  @ApiProperty({
    example: true,
    description: 'Explicit user confirmation acknowledging deployment to the connected Salesforce org.',
  })
  @IsBoolean()
  @Equals(true)
  confirmDeploy!: true;
}

export type SalesforceEnvironment = 'production' | 'sandbox';

export class ConnectSalesforceDto {
  @ApiPropertyOptional({
    enum: ['production', 'sandbox'],
    description:
      'Target Salesforce login host: production (login.salesforce.com, includes Developer Edition) or sandbox (test.salesforce.com).',
  })
  @IsOptional()
  @IsIn(['production', 'sandbox'])
  environment?: SalesforceEnvironment;
}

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

  @ApiPropertyOptional({ enum: ['account', 'guest'] })
  mode?: 'account' | 'guest';

  @ApiPropertyOptional({ nullable: true })
  sessionExpiresAt?: string | null;
}
