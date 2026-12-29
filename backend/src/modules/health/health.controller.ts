import { Controller, Get, HttpStatus, Res } from '@nestjs/common';
import { ApiOkResponse, ApiServiceUnavailableResponse, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import { HealthResponseDto } from './health.dto';
import { HealthService } from './health.service';

@ApiTags('health')
@Controller('health')
export class HealthController {
  constructor(private readonly healthService: HealthService) {}

  @Get()
  @ApiOkResponse({ type: HealthResponseDto, description: 'API and database are healthy' })
  @ApiServiceUnavailableResponse({
    type: HealthResponseDto,
    description: 'API is running, but database connectivity failed',
  })
  async getHealth(@Res() response: Response): Promise<void> {
    const report = await this.healthService.check();
    const statusCode =
      report.status === 'ok' ? HttpStatus.OK : HttpStatus.SERVICE_UNAVAILABLE;
    response.status(statusCode).json(report);
  }
}
