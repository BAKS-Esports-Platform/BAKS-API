import { RpcValidationLogFilter } from '@app/common';
import {
  Controller,
  UseFilters,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { SendMailDto } from './dto/rpcValidation.dto';
import { EmailSenderService } from './email-sender.service';
import { QueueName } from '@app/common/constants/queue-names.const';

@Controller()
export class MailerMicroController {
  constructor(private readonly emailSenderService: EmailSenderService) {}

  @UsePipes(new ValidationPipe({ transform: true }))
  @UseFilters(new RpcValidationLogFilter())
  @EventPattern(QueueName.Mailer.SentMessage)
  async update_avatar(@Payload() data: SendMailDto) {
    return await this.emailSenderService.sendEmail(data);
  }
}
