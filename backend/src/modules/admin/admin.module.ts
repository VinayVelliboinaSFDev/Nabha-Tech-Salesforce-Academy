import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { AdminCmsService } from './admin.cms.service';
import { AdminController } from './admin.controller';

@Module({
  imports: [AuthModule],
  controllers: [AdminController],
  providers: [AdminCmsService],
  exports: [AdminCmsService],
})
export class AdminModule {}
