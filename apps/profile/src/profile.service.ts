import { UserEntity } from '@app/common';
import {
  RequestsEnum,
  RequestsStatusEnum,
} from '@app/common/contracts/requests';
import { BadRequestException, Injectable } from '@nestjs/common';
import { I18nContext, I18nService } from 'nestjs-i18n';
import { ProfileRPC } from './@rpc/models/request.patern';
import { RpcProfileService } from './@rpc/rpc.service';
import { SearchUserData } from './dto/search.class';
import {
  StorageUser,
  UpdateStorageDto,
} from './dto/update-profile-storage.dto';
import { FriendsPaginationDto } from './dto/user-friends-pagination.dto';
import { ProfileUserRepository } from './repository/profile-user.repository';
import { SearchPaginationDto } from './dto/search.dto';

@Injectable()
export class ProfileService {
  constructor(
    private readonly i18nService: I18nService,
    private readonly rpcProfileService: RpcProfileService,
    private readonly profileUserRepository: ProfileUserRepository,
  ) {}

  async findUserSlug(slug: string, user?: UserEntity) {
    if (user) {
      const user_slug = await this.profileUserRepository.getOneUserSlugJoin(
        slug,
        {
          setting: true,
          followers: true,
        },
      );
      const blacklist =
        await this.profileUserRepository.findAllBlacklistId(user);
      const my_friends =
        await this.profileUserRepository.findAllFriendListId(user);
      const check_request: ProfileRPC.ManyRequest = {
        type: RequestsEnum.friend_invite,
        status: RequestsStatusEnum.open,
        uid: user.id,
      };

      const request = await this.rpcProfileService.performMessageOperation(
        'social',
        'get_many_request',
        check_request,
      );

      const data = new SearchUserData(
        [user_slug],
        request,
        blacklist,
        my_friends,
      );
      const users = data.prepareData(user.id);
      return users[0];
    }

    return await this.profileUserRepository.getOneUserSlugJoin(slug, {
      setting: true,
    });
  }

  async update_storage(storage: UpdateStorageDto): Promise<UserEntity> {
    const updateMap: Record<StorageUser, Partial<UserEntity>> = {
      [StorageUser.avatar]: { avatar: storage.file_name },
      [StorageUser.header]: { header: storage.file_name },
    };

    const updateData = updateMap[storage.resource];

    if (!updateData) {
      throw new BadRequestException(
        this.i18nService.t('errors.BAD_REQUEST_DEF', {
          lang: I18nContext.current().lang,
        }),
      );
    }

    return this.profileUserRepository.update(
      { id: storage.user_id },
      updateData,
    );
  }

  async findUserSlugFriends(slug: string, query: FriendsPaginationDto) {
    const user = await this.profileUserRepository.findOne({ slug: slug });
    return await this.profileUserRepository.findAllUserFriend(user, query, [
      'nickname',
      'avatar',
      'slug',
      'id',
    ]);
  }

  async findUserLike(query: SearchPaginationDto, _user: UserEntity) {
    const users = await this.profileUserRepository.findLike(query);
    const blacklist =
      await this.profileUserRepository.findAllBlacklistId(_user);
    const my_friends =
      await this.profileUserRepository.findAllFriendListId(_user);
    if (users) {
      const check_request: ProfileRPC.ManyRequest = {
        type: RequestsEnum.friend_invite,
        status: RequestsStatusEnum.open,
        uid: _user.id,
      };
      const request = await this.rpcProfileService.performMessageOperation(
        'social',
        'get_many_request',
        check_request,
      );
      const data = new SearchUserData(
        users.data,
        request,
        blacklist,
        my_friends,
      );
      users.data = data.prepareData(_user.id);
      return users;
    }
  }
}
