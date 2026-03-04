import { Module } from '@nestjs/common';
import { LobbyService } from './lobby.service';
import { LobbyGateway } from './lobby.gateway';
import { RemoveLobbyService } from './services/remove.service';
import { NotificationLobbyService } from './services/notification.service';
import { CreateLobbyService } from './services/create.service';
import { InviteLobbyService } from './services/invite.service';
import { ConnectLobbyService } from './services/connection.service';
import { MembersLobbyService } from './services/members.service';
import { KickLobbyService } from './services/kick.service';
import { ChangeLobbyOwnerService } from './services/change_owner.service';

@Module({
  providers: [
    LobbyGateway,
    LobbyService,
    // actions
    RemoveLobbyService,
    CreateLobbyService,
    InviteLobbyService,
    NotificationLobbyService,
    ConnectLobbyService,
    MembersLobbyService,
    KickLobbyService,
    ChangeLobbyOwnerService,
  ],
  exports: [KickLobbyService],
})
export class LobbyGatewayModule {}
