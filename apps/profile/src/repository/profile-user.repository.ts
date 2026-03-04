import { AbstractRepository, UserEntity } from '@app/common';
import {
  DataDto,
  DataMetaDto,
  OneDataDto,
} from '@app/common/contracts/pagination';
import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { I18nContext, I18nService } from 'nestjs-i18n';
import { FriendsPaginationDto } from '../dto/user-friends-pagination.dto';
import { SearchPaginationDto } from '../dto/search.dto';
import { ProfileSlugLeftJoinOptions } from '../interfaces/relations.interface';

@Injectable()
export class ProfileUserRepository extends AbstractRepository<UserEntity>(
  UserEntity,
) {
  protected readonly logger = new Logger(ProfileUserRepository.name);
  private readonly i18nService: I18nService;

  async findLike(query: SearchPaginationDto): Promise<DataDto<UserEntity>> {
    const user = this.repository
      .createQueryBuilder('user')
      .where('user.nickname ILIKE :nick', {
        nick: `${query.query}%`,
      })
      .leftJoinAndSelect('user.followers', 'followers')
      .orderBy('user.id', query.order)
      .skip(query.skip)
      .take(query.take);

    const itemCount = await user.getCount();
    const { entities } = await user.getRawAndEntities();

    const blacklistMetaDto = new DataMetaDto({
      itemCount,
      dataOptionsDto: query,
    });

    return new DataDto<UserEntity>(entities, blacklistMetaDto);
  }

  async findAllBlacklistId(entity: UserEntity) {
    return await this.repository
      .createQueryBuilder('user')
      .select('user.id')
      .leftJoin('user.blocked', 'blocked')
      .where('blocked.blocking_id = :id', { id: entity.id })
      .getMany();
  }

  async getUserExict(users: number[]): Promise<boolean> {
    const userExists = await this.repository
      .createQueryBuilder('user')
      .where('user.id IN (:...users)', { users: users })
      .getCount();

    return userExists === users.length;
  }

  async findAllFriendListId(entity: UserEntity) {
    return await this.repository
      .createQueryBuilder('user')
      .select('user.id')
      .leftJoin('user.following', 'following')
      .where('following.follower_id = :id', { id: entity.id })
      .getMany();
  }

  async findAllUserFriend(
    user: UserEntity,
    pagination: FriendsPaginationDto,
    properties: Array<keyof UserEntity>,
    exclude = true,
  ) {
    const friends = this.repository
      .createQueryBuilder('user')
      .innerJoin('user.following', 'following', 'following.follower_id = :id', {
        id: user.id,
      })
      .innerJoin(
        'user.followers',
        'followers',
        'followers.following_id = :id',
        { id: user.id },
      );

    if (pagination.search) {
      friends.andWhere('(user.nickname ILIKE :search)', {
        search: `%${pagination.search}%`,
      });
    }

    if (properties && properties.length > 0) {
      friends.select(properties.map((field) => `user.${field}`));
    }

    friends
      .orderBy('user.id', pagination.order)
      .skip(pagination.skip)
      .take(pagination.take);

    const itemCount = await friends.getCount();
    const { entities } = await friends.getRawAndEntities();

    const blacklistMetaDto = new DataMetaDto({
      itemCount,
      dataOptionsDto: pagination,
    });

    return new DataDto<UserEntity>(entities, blacklistMetaDto, exclude);
  }

  async getOneUserSlugJoin(
    slug: string,
    leftJoin: ProfileSlugLeftJoinOptions = {},
    exclude = true,
  ): Promise<UserEntity> {
    const userQuery = this.repository
      .createQueryBuilder('user')
      .where('user.slug = :slug', { slug: slug });

    Object.entries(leftJoin).forEach(([relation, include]) => {
      if (include) {
        userQuery.leftJoinAndSelect(`user.${relation}`, relation);
      }
    });

    const result = await userQuery.getOne();
    const info = new OneDataDto<UserEntity>(result, exclude);
    if (!info.data) {
      throw new NotFoundException(
        this.i18nService.t('errors.LIB_ONE_NOT_FOUND', {
          lang: I18nContext.current().lang,
        }),
      );
    }
    return info.data;
  }
}
