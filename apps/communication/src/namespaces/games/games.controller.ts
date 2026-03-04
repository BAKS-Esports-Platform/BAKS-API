import { Controller } from '@nestjs/common';
import { EventPattern, MessagePattern, Payload } from '@nestjs/microservices';
import { NotificationGameService } from './services/notification.service';
import { AcceptRequestDto, QueueStatusDto } from './dto/notification.dto';
import { CommunicationRpc, TStage } from '@app/common';
import { StartServerService } from './services/actions/start_server.service';
import { FinishServerService } from './services/actions/finish_server.service';
import { NotifyRating } from './types/server.types';

@Controller()
export class GamesController {
  constructor(
    private readonly startServerService: StartServerService,
    private readonly finishServerService: FinishServerService,
    private readonly notification: NotificationGameService,
  ) {}

  @EventPattern(CommunicationRpc.Games.GAME_QUEUE_STATUS)
  game_status(@Payload() payload: QueueStatusDto) {
    this.notification.game_status(payload);
  }

  @MessagePattern(CommunicationRpc.Games.SEND_ACCEPT)
  async accept_request(@Payload() payload: AcceptRequestDto) {
    this.notification.send_accept_request(payload);
    return { status: true };
  }

  @EventPattern(CommunicationRpc.Games.GAME_DECLINE)
  decline_game(@Payload() payload: AcceptRequestDto) {
    this.notification.send_decline_notification(payload);
  }

  @EventPattern(CommunicationRpc.Games.BACK_TO_QUEUE)
  back_to_queue(@Payload() payload: AcceptRequestDto) {
    this.notification.send_back_to_queue_notification(payload);
  }

  @EventPattern(CommunicationRpc.Games.GAME_CANCELED)
  game_canceled(@Payload() payload: AcceptRequestDto) {
    this.notification.send_game_canceled_notification(payload);
  }

  @EventPattern(CommunicationRpc.Games.BAN_MAP)
  external_map_ban(@Payload() payload: any) {
    this.notification.ban_map_notification(payload.sessions, payload.stage);
  }

  @EventPattern(CommunicationRpc.Games.SERVER_STARTS)
  server_starts(@Payload() payload: { sessions: string[]; stage: TStage }) {
    this.notification.server_starts(payload.sessions, payload.stage);
  }

  @EventPattern(CommunicationRpc.Games.SERVER_STARTED)
  server_started(@Payload() payload: any) {
    this.startServerService.server_started(payload);
  }

  @EventPattern(CommunicationRpc.Games.SERVER_FINISHED)
  async server_finished(@Payload() payload: any) {
    await this.finishServerService.server_finished(payload.pack);
  }

  @EventPattern(CommunicationRpc.Games.RATING_READY)
  game_result_ready(@Payload() payload: NotifyRating) {
    this.finishServerService.result_ready(payload);
  }
}
