import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { SalesforceClient } from './salesforce.client';
import { SalesforceController } from './salesforce.controller';
import { SalesforceService } from './salesforce.service';

@Module({
  imports: [AuthModule],
  controllers: [SalesforceController],
  providers: [SalesforceClient, SalesforceService],
  exports: [SalesforceService],
})
export class SalesforceModule {}
