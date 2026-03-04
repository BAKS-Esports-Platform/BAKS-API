import { AbstractRepository, PermissionEntity, UserEntity } from '@app/common';
import { Injectable, Logger } from '@nestjs/common';
import { UserSearchDto } from '../dto/user-search.dto';

@Injectable()
export class UsersControlRepo extends AbstractRepository<UserEntity>(
  UserEntity,
) {
  protected readonly logger = new Logger(UsersControlRepo.name);

  async userAdminSearch(query: UserSearchDto) {
    const isNumeric = /^\d+$/.test(query.search);
    const searchId = isNumeric ? Number(query.search) : query.search;
    const qb = this.repository
      .createQueryBuilder('user')
      .where('user.nickname ILIKE :search OR user.email ILIKE :search', {
        search: `%${query.search}%`,
      });

    if (isNumeric) {
      qb.orWhere('user.id = :searchId', { searchId });
    }

    return await qb
      .take(query.take)
      .leftJoinAndSelect('user.permission', 'permissions')
      .getMany();
  }
}
