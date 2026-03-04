import { Injectable } from '@nestjs/common';
import { NotificationEmailDto } from './dto/notification-email.dto';

@Injectable()
export class NotificationsService {
  async notifyEmail(data: NotificationEmailDto) {
    console.log(data);
  }
}
