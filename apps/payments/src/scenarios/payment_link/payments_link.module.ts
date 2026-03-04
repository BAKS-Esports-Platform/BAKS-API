import { Module } from '@nestjs/common';
import { PaymentsLinkController } from './payment_link.controller';
import { PaymentsLinkService } from './payment_link.service';
import { EntityRegisterModule } from '../../entities/entity-register.module';
import { MailService } from '../../mail/mail.service';

@Module({
  imports: [EntityRegisterModule],
  controllers: [PaymentsLinkController],
  providers: [PaymentsLinkService, MailService],
})
export class PaymentsLinkModule {}
