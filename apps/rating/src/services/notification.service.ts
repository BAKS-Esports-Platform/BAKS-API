import { COMMUNICATION_SERVICE, CommunicationRpc } from '@app/common';
import { Inject, Injectable } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { NotifyRatingDto } from '../dto/notify.dto';

@Injectable()
export class NotificationService {
  constructor(
    @Inject(COMMUNICATION_SERVICE) private readonly communication: ClientProxy,
  ) {}

  public rating_colculated(result: NotifyRatingDto) {
    this.communication.emit(CommunicationRpc.Games.RATING_READY, result);
  }
}
