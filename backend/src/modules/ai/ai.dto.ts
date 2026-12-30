import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export type AssistantMode = 'explain' | 'code' | 'debug' | 'interview';

export class AskAssistantDto {
  @ApiProperty({ enum: ['explain', 'code', 'debug', 'interview'] })
  @IsIn(['explain', 'code', 'debug', 'interview'])
  mode!: AssistantMode;

  @ApiProperty({ example: 'How do governor limits reset in Batch Apex?' })
  @IsString()
  @MinLength(3)
  @MaxLength(2000)
  message!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(100)
  lessonSlug?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @MaxLength(4000)
  codeSnippet?: string;

  @ApiPropertyOptional({
    description:
      'Optional REAL execution result from the simulator or Salesforce org. Without this, the assistant will NEVER claim code was executed.',
  })
  @IsOptional()
  @IsString()
  @MaxLength(2000)
  executionResult?: string;
}
