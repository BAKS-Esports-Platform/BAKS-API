import { CommunicationRpc, MicroservicesBootstrap } from '@app/common';
import { Inject, Injectable } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { SocketSessionData } from '@ws/session/dto/session.data';
import { SocketSessionDto } from '@ws/session/dto/session.dto';

@Injectable()
export class NotificationService {
  constructor(
    @Inject(MicroservicesBootstrap.Names.COMMUNICATION_SERVICE)
    private readonly communication: ClientProxy,
  ) {}

  public decline_notify(sessions: SocketSessionDto[]) {
    const payload = {
      sessions: sessions.map((s) => s.id.toString()),
    };
    this.communication.emit(CommunicationRpc.Games.GAME_DECLINE, payload);
  }

  public decline_back_to_queue(sessions: SocketSessionDto[]) {
    const payload = {
      sessions: sessions.map((s) => s.id.toString()),
    };
    this.communication.emit(CommunicationRpc.Games.BACK_TO_QUEUE, payload);
  }

  public cancel_game_notification(sessions: SocketSessionData[]) {
    if (!sessions) {
      return null;
    }
    const payload = {
      sessions: sessions.map((session) => session.data.id.toString()),
    };
    this.communication.emit(CommunicationRpc.Games.GAME_CANCELED, payload);
  }
}
