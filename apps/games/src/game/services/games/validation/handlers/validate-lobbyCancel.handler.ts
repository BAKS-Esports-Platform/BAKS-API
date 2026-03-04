import { Injectable, Logger } from '@nestjs/common';
import {
  GameValidationContext,
  GameValidationHandler,
} from '../types/game-validation.type';
import { sessionContextValidate } from '../helpers/validation.helper';
import { WsLobbyService } from '@ws/session/main/session-lobby.service';
import { WsSessionService } from '@ws/session';
import { LobbyData } from '@ws/session/dto/lobby.dto';
import { SocketSessionData } from '@ws/session/dto/session.data';

@Injectable()
export class ValidationLobbyCancelHandler implements GameValidationHandler {
  private readonly logger = new Logger(ValidationLobbyCancelHandler.name);
  constructor(
    private readonly lobbyService: WsLobbyService,
    private readonly session: WsSessionService,
  ) {}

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
    return lobbyMemberSessions;
  }
}
