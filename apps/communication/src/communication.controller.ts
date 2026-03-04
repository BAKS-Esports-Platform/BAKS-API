import { Controller, Inject } from '@nestjs/common';
import { ClientProxy, EventPattern, Payload } from '@nestjs/microservices';
import { CommunicationService } from './communication.service';
import { AddFriendDto } from './ws_dto/add_friend.dto';
import { SocialDto } from './ws_dto/social.dto';
import { TWarmupDto } from './public/dto/warmup.dto';
import { PublicService } from './public/public.service';
import { OfflineService } from './@services/offline.service';
import { CommunicationRpc, MicroservicesBootstrap } from '@app/common';

@Controller()
export class CommunicationController {
  constructor(
    private readonly communicationService: CommunicationService,
    private readonly publicService: PublicService,
    private readonly offlineService: OfflineService,
    @Inject(MicroservicesBootstrap.Names.GAME_SERVICE)
    private readonly game: ClientProxy,
  ) {}

  @EventPattern(CommunicationRpc.Social.NEW_FRIEND)
  addNewFriendSession(@Payload() payload: AddFriendDto) {
    this.communicationService.addNewFriend(payload);
  }

  @EventPattern(CommunicationRpc.Social.BAN_USER)
  banUser(@Payload() payload: SocialDto) {
    this.communicationService.ban_user(payload.user_id, payload.person_id);
  }

  @EventPattern(CommunicationRpc.Social.UNBAN_USER)
  unbanUser(@Payload() payload: SocialDto) {
    this.communicationService.unban_user(payload.user_id, payload.person_id);
  }

  @EventPattern(CommunicationRpc.Public.WARMAP_UPDATE)
  update_warmap_data(@Payload() payload: TWarmupDto) {
    this.communicationService.update_warmup(payload);
  }

  @EventPattern(CommunicationRpc.Public.ONLINE_UPDATE)
  update_online(@Payload() payload: string) {
    this.publicService.update_online(payload);
  }

  @EventPattern(CommunicationRpc.Public.OFFLINE_UPDATE)
  async update_offline(@Payload() payload: string) {
    await this.offlineService.diconnected(payload);
  }

  // @Post('test_start_rtmm')
  // async test(@Body() ad: any) {
  //   return await lastValueFrom(
  //     this.game
  //       .send(GamesRPC.START_TOURNAMENT_GAME, ad)
  //       .pipe(catchError((e) => e)),
  //   );
  // }
}
