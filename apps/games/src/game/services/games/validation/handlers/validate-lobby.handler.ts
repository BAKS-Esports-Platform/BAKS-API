import {
  BadRequestException,
  forwardRef,
  Inject,
  Injectable,
  Logger,
} from '@nestjs/common';
import {
  GameValidationContext,
  GameValidationHandler,
} from '../types/game-validation.type';
import { sessionContextValidate } from '../helpers/validation.helper';
import { WsLobbyService } from '@ws/session/main/session-lobby.service';
import { WsSessionService } from '@ws/session';
import { GameValidationService } from '../validation.service';
import { UserEntity } from '@app/common';
import { ConfigService } from '@nestjs/config';
import { LobbyData } from '@ws/session/dto/lobby.dto';
import { SocketSessionData } from '@ws/session/dto/session.data';

@Injectable()
export class ValidationLobbyHandler implements GameValidationHandler {
  private readonly logger = new Logger(ValidationLobbyHandler.name);
  private readonly LOBBY_MAX_LENGTH: number;
  constructor(
    private readonly lobbyService: WsLobbyService,
    private readonly session: WsSessionService,
    @Inject(forwardRef(() => GameValidationService))
    private readonly gameValidation: GameValidationService,
    private readonly configService: ConfigService,
  ) {
    this.LOBBY_MAX_LENGTH =
      Number(this.configService.get('READY_PACK_COUNT')) / 2;
  }

  async handle(context: GameValidationContext): Promise<GameValidationContext> {
    sessionContextValidate(context, this.logger);

    if (!context.session.inLobby) {
      return context;
    }

    const lobby = await this.getAndValidateLobby(context);
    if (!lobby) {
      return context;
    }

    const lobbyMemberSessions = await this.validateLobbyMembers(context, lobby);
    context.result.sessions = [
      ...context.result.sessions,
      ...lobbyMemberSessions,
    ];

    if (context.result.sessions.length > this.LOBBY_MAX_LENGTH) {
      throw new BadRequestException('Player Limit Exceeded');
    }
    return context;
  }

  private async getAndValidateLobby(
    context: GameValidationContext,
  ): Promise<LobbyData | null> {
    const lobby = await this.lobbyService.get_lobby(context.session.lobby_id);
    if (!lobby) {
      context.session.lobby_id = '';
      await this.session.setSession(
        context.session.session_id,
        context.session.data,
      );
      return null;
    }
    return lobby;
  }

  private async validateLobbyMembers(
    context: GameValidationContext,
    lobby: LobbyData,
  ): Promise<SocketSessionData[]> {
    const lobbyMemberIds = lobby.getMembersWithoutUser(context.session.data.id);
    const lobbyMemberSessions = await this.session.getSessions(lobbyMemberIds);

    await Promise.all(
      lobbyMemberSessions.map(async (memberSession: SocketSessionData) => {
        const memberValidationContext: GameValidationContext = {
          player: { id: memberSession.data.id } as UserEntity,
          session: memberSession,
        };

        await this.gameValidation.validateInternal(memberValidationContext, [
          'steamExist',
          'inQueue',
        ]);
      }),
    );
    return lobbyMemberSessions;
  }
}
