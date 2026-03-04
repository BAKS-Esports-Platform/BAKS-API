import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import {
  MicroservicesBootstrap,
  CommunicationRpc,
  DataRequest,
  UserEntity,
} from '@app/common';
import { UserRepository } from '../repository/user.repository';
import { AddFriendDto } from './dto/add-friend.dto';
import { FriendlistRepository } from '../repository/friendlist.repository';
import { ClientProxy, RpcException } from '@nestjs/microservices';
import {
  RequestsEnum,
  RequestsStatusEnum,
} from '@app/common/contracts/requests';
import { catchError, firstValueFrom, map, tap, throwError } from 'rxjs';
import { AcceptDeclineDto } from './dto/accept-decline.dto';
import { PaginationDto } from '@app/common/contracts/pagination';
import { CreateRequestDto } from './dto/create.dto';
import { FriendlistEntity } from '@app/common/models/friendlist.entity';
import { CancelDto } from './dto/cancel.dto';
import { RemoveService } from './actions/remove.service';
import { RequestsService } from '../requests/requests.service';

@Injectable()
export class FriendlistService {
  constructor(
    @Inject(MicroservicesBootstrap.Names.COMMUNICATION_SERVICE)
    private readonly communicationService: ClientProxy,
    private readonly friendlistRepository: FriendlistRepository,
    private readonly userRepository: UserRepository,
    private readonly removeService: RemoveService,
    private readonly requestService: RequestsService,
  ) {}

  async addFriend(user: UserEntity, person: AddFriendDto) {
    if (person.user_id === user.id) {
      throw new BadRequestException('You cannot add yourself.');
    }

    const _person = await this.userRepository.findOne(
      { id: person.user_id },
      {
        skipError: true,
        transform: true,
      },
    );

    if (!_person) {
      throw new BadRequestException('Identity not found.');
    }

    const check =
      await this.friendlistRepository.findByFollowingIdAndFollowerId(
        user.id,
        person.user_id,
      );

    if (check) {
      throw new BadRequestException(
        'The user is already on your friends list.',
      );
    }

    const request = new CreateRequestDto();
    request.from = user;
    request.to = _person;
    request.type = RequestsEnum.friend_invite;
    return await this.requestService.createInviteRequest(request);
  }

  async acceptRequest(user: UserEntity, data: AcceptDeclineDto) {
    const user_for_add = await this.userRepository.findOne(
      { id: data.user_id },
      {
        skipError: false,
      },
    );

    if (!user_for_add) {
      throw new BadRequestException('The user to be added was not found.');
    }

    try {
      await this.friendlistRepository.cross_add_to_friendlist(
        user,
        user_for_add,
      );
      await this.requestService.removeRequest(data.request_id);
      const dataRequest = new DataRequest({
        status: true,
        data: user_for_add,
        message: 'User added to friendlist.',
      });

      const payload = { user_id: user.id, added: dataRequest };
      this.communicationService.emit(
        CommunicationRpc.Social.NEW_FRIEND,
        payload,
      );
      return dataRequest;
    } catch (e) {
      throw new BadRequestException('Cant add user.');
    }
  }

  async declineRequest(data: AcceptDeclineDto) {
    await this.requestService.removeRequest(data.request_id);
    return {
      status: true,
      message: 'User denied.',
    };
  }

  async deletePersonFromFriendlist(id: number, user: UserEntity) {
    return await this.removeService.deletePersonFromFriendlist(id, user);
  }

  async getFriendList(page: PaginationDto, user: UserEntity) {
    return await this.userRepository.findAllFriendlist(page, user);
  }

  async getFriendMs(user: UserEntity): Promise<{
    ids: number[];
    friends: UserEntity[];
  }> {
    const friendlist = (await this.friendlistRepository.findAllFriendlist(
      user,
    )) as unknown as FriendlistEntity[];
    return {
      ids: (
        friendlist.map((v) => v.follower_id) as unknown as UserEntity[]
      ).map((f) => f.id),
      friends: friendlist.map((f) => f.follower_id) as unknown as UserEntity[],
    };
  }

  async cancelRequest(user: UserEntity, data: CancelDto) {
    return await this.requestService.cancelRequest({
      id: data.request_id,
      uid: user.id,
    });
  }
}
