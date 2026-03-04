import { UserEntity, slug } from '@app/common';
import { BadRequestException, Injectable } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';

import {
  RequestsEnum,
  RequestsStatusEnum,
} from '@app/common/contracts/requests';

import { ProfileRPC } from '../@rpc/models/request.patern';
import { RpcProfileService } from '../@rpc/rpc.service';
import { SearchUserData } from '../dto/search.class';
import { UserSetsRepository } from '../profile-settings/repository/profile-setting.repository';
import { ProfileUserRepository } from '../repository/profile-user.repository';

@Injectable()
export class GenProfileService {
  constructor(
    private readonly rpcProfileService: RpcProfileService,
    private readonly profileUserRepository: ProfileUserRepository,
    private readonly userSetsRepository: UserSetsRepository,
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

  //Only_dev mode - delete for production
  async reslug_user() {
    try {
      const usersWithNullSlug =
        await this.profileUserRepository.repository.find({
          where: { slug: null },
        });

      for (const user of usersWithNullSlug) {
        const uniqueSlug = await slug<UserEntity>(
          uuidv4(),
          this.profileUserRepository.repository,
        );
        user.slug = uniqueSlug;
        await this.profileUserRepository.repository.save(user);
      }
      return {
        status: true,
        message: 'All users with null slug have been successfully updated.',
      };
    } catch (error) {
      throw new BadRequestException('Failed to update users with null slug.');
    }
  }

  //Only_dev mode - delete for production
  async rating_generate() {
    try {
      const usersWithNullRating = await this.profileUserRepository.repository
        .createQueryBuilder('user')
        .where('rating.id IS NULL')
        .leftJoin('user.rating', 'rating')
        .getMany();

      for (const user of usersWithNullRating) {
        const userRating = await this.rpcProfileService.performMessageOperation(
          'rating',
          'create_rating',
          { user: user },
        );

        user.rating = userRating;
        await this.profileUserRepository.repository.save(user);
      }
      return {
        status: true,
        message: 'All users with null rating have been successfully updated.',
      };
    } catch (error) {
      throw new BadRequestException('Failed to update users with null rating.');
    }
  }

  async setting_generate() {
    try {
      const usersWithNullSets = await this.profileUserRepository.repository
        .createQueryBuilder('user')
        .where('sets.id IS NULL')
        .leftJoin('user.setting', 'sets')
        .getMany();
      for (const user of usersWithNullSets) {
        const userSets = await this.userSetsRepository.create({
          hide_personal: false,
        }); //create for users
        user.setting = userSets;
        await this.profileUserRepository.repository.save(user);
      }
      return {
        status: true,
        message: 'All users with null setting have been successfully updated.',
      };
    } catch (error) {
      throw new BadRequestException(
        'Failed to update users with null setting.',
      );
    }
  }
}
