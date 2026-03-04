import { AbstractRepository, UserEntity } from '@app/common';
import { Injectable } from '@nestjs/common';

@Injectable()
export class UserRepoisitory extends AbstractRepository<UserEntity>(
  UserEntity,
) {
  async find_by_ids(ids: number[]) {
    return await this.repository
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.rating', 'rating')
      .where('user.id IN (:...users)', { users: ids })
      .getMany();
  }
}
