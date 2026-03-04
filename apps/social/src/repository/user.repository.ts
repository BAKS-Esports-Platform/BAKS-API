import { AbstractRepository, UserEntity } from '@app/common';
import {
  PaginationDto,
  DataDto,
  DataMetaDto,
  OneDataDto,
} from '@app/common/contracts/pagination';
import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class UserRepository extends AbstractRepository<UserEntity>(UserEntity) {
  private logger = new Logger(UserRepository.name);

  async findAllBlacklist(
    pagination: PaginationDto,
    entity: UserEntity,
  ): Promise<DataDto<UserEntity>> {
    const blacklist = await this.repository
      .createQueryBuilder('user')
      .leftJoin('user.blocked', 'blocked')
      .where('blocked.blocking_id = :id', { id: entity.id });

    blacklist
      .orderBy('user.id', pagination.order)
      .skip(pagination.skip)
      .take(pagination.take);

    if (pagination.filter) {
      for (const key in pagination.filter) {
        blacklist.andWhere(`user.${key} = :${key}`, {
          [key]: pagination.filter[key],
        });
      }
    }
    const itemCount = await blacklist.getCount();
    const { entities } = await blacklist.getRawAndEntities();

    const blacklistMetaDto = new DataMetaDto({
      itemCount,
      dataOptionsDto: pagination,
    });

    return new DataDto<UserEntity>(entities, blacklistMetaDto);
  }

  async findAllFriendlist(
    pagination: PaginationDto,
    entity: UserEntity,
  ): Promise<DataDto<UserEntity>> {
    const friendlist = await this.repository
      .createQueryBuilder('user')
      .leftJoin('user.followers', 'friendlist')
      .where('friendlist.following_id = :id', { id: entity.id });

    friendlist
      .orderBy('user.id', pagination.order)
      .skip(pagination.skip)
      .take(pagination.take);

    if (pagination.filter) {
      for (const key in pagination.filter) {
        friendlist.andWhere(`user.${key} = :${key}`, {
          [key]: pagination.filter[key],
        });
      }
    }
    const itemCount = await friendlist.getCount();
    const { entities } = await friendlist.getRawAndEntities();

    const friendlistMetaDto = new DataMetaDto({
      itemCount,
      dataOptionsDto: pagination,
    });

    return new DataDto<UserEntity>(entities, friendlistMetaDto);
  }
}
