import { AbstractRepository, UserEntity } from '@app/common';
import { ArrayDataDto, OneDataDto } from '@app/common/contracts/pagination';
import { isRelation } from '@app/common/utils/relation-orm.utils';
import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { I18nContext, I18nService } from 'nestjs-i18n';
import { SlugLeftJoinOptions } from '../../interfaces/relations.interface';
import { TakeUsersDto } from '../dto/take-users-data.dto';

@Injectable()
export class UserRepository extends AbstractRepository<UserEntity>(UserEntity) {
  protected readonly logger = new Logger(UserRepository.name);
  private readonly i18nService: I18nService;

  async findUsersInfo(takeUsers: TakeUsersDto) {
    const entity = this.repository
      .createQueryBuilder('user')
      .where('user.id IN (:...users)', {
        users: takeUsers.user,
      })
      .select('user.id');
    if (takeUsers.fields && takeUsers.fields.length > 0) {
      entity.addSelect(takeUsers.fields.map((field) => `user.${field}`));
    }

    if (takeUsers.relations && takeUsers.relations.length > 0) {
      const metadata = this.repository.metadata;

      for (const relation of takeUsers.relations) {
        if (await isRelation(String(relation), metadata)) {
          entity.leftJoinAndSelect(
            `user.${String(relation)}`,
            relation.toString(),
          );
        }
      }
    }

    const entities = await entity.getMany();
    const entities_exclude = new ArrayDataDto<UserEntity>(entities);

    return entities_exclude.data;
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

  async getOneUserSlugJoin(
    slug: string,
    leftJoin: SlugLeftJoinOptions = {},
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
