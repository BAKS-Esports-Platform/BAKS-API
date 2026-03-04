import { Injectable } from '@nestjs/common';
import { OnGateway } from '@ws/session/gateway/on.gateway';
import { TWarmupDto } from './dto/warmup.dto';
import { PUBLIC_NAMESPACE } from './constants/public.constants';
import {
  PUBLIC_NOTIFICATION_EVENT,
  PUBLIC_WARMUP_NOTIFY,
  UPDATE_ONLINE,
} from './constants/notify.constants';
import { NotificationData } from '../contracts/notify.contracts';

@Injectable()
export class PublicService {
  constructor(private readonly onGateway: OnGateway) {}

  private notification_data(type: string, data: any): NotificationData {
    return {
      type: type,
      data: data,
    };
  }

  public update_warmup(payload: TWarmupDto) {
    this.onGateway.server
      .of(PUBLIC_NAMESPACE)
      .emit(
        PUBLIC_NOTIFICATION_EVENT,
        this.notification_data(PUBLIC_WARMUP_NOTIFY, payload),
      );
  }

  public update_online(payload: string) {
    this.onGateway.server.of(PUBLIC_NAMESPACE).emit(UPDATE_ONLINE, payload);
  }
}
