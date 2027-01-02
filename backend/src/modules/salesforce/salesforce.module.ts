import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { SalesforceClient } from './salesforce.client';
import { SalesforceController } from './salesforce.controller';
import { SalesforceGuestSessionStore } from './salesforce-guest-session.store';
import { SalesforceService } from './salesforce.service';

@Module({
  imports: [AuthModule],
  controllers: [SalesforceController],
  providers: [
    SalesforceClient,
    SalesforceGuestSessionStore,
    SalesforceService,
  ],
  exports: [SalesforceService],
})
export class SalesforceModule {}
