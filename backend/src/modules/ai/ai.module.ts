import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { AiController } from './ai.controller';
import { AiAssistantService } from './ai.service';

@Module({
  imports: [AuthModule],
  controllers: [AiController],
  providers: [AiAssistantService],
  exports: [AiAssistantService],
})
export class AiModule {}
