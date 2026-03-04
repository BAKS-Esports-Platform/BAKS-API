import { Injectable } from '@nestjs/common';
import { OnGateway } from '@ws/session/gateway/on.gateway';
import { RequestNotificationDto } from './dto/request.dto';

@Injectable()
export class NotificationService {
  constructor(private readonly onGateway: OnGateway) {}

  async send__new_request_notification(data: RequestNotificationDto) {
    this.onGateway.server
      .of('notifications')
      .to(data.request.toId.toString())
      .emit('new_request', {
        action: data.type,
        id: data.request.id,
        type: data.request.type,
        status: data.request.status,
        fromId: data.request.fromId,
        toId: data.request.toId,
      });
  }
}
