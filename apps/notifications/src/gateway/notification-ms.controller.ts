import { Controller } from '@nestjs/common';
import { SystemAuthGatewayService } from './notification-auth.service';
import { EventPattern, Payload } from '@nestjs/microservices';
import { PersonalSocketNotifyDto } from '../dto/invite-socket.dto';

@Controller('system-auth')
export class NotificationMsController {
  constructor(
    private readonly systemGatawayService: SystemAuthGatewayService,
  ) {}

  @EventPattern('personal_socket_notify')
  invite_socket_notify(@Payload() data: PersonalSocketNotifyDto) {
    this.systemGatawayService.sendPersonalNotify(data);
  }
}
