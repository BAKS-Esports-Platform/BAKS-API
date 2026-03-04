import { Injectable } from '@nestjs/common';
import { UserFindAllDto } from './dto/user-all.dto';
import { UserSearchDto } from './dto/user-search.dto';
import { UsersControlRepo } from './repository/access_permission.repository';

@Injectable()
export class UsersControlService {
  constructor(private readonly userAdminRepo: UsersControlRepo) {}

  async searchUser(query: UserSearchDto) {
    return await this.userAdminRepo.userAdminSearch(query);
  }

  async findAllUser(dto: UserFindAllDto) {
    return this.userAdminRepo.findAll(dto, {
      relations: ['rating'],
      transform: false,
      ...(dto.search
        ? {
            like: {
              search: { nickname: dto.search, email: dto.search },
              type: 'OR',
              operator: 'ILIKE',
            },
          }
        : {}),
      ...(dto.orderBy
        ? {
            order: {
              ...(dto.orderBy && { column: dto.orderBy, order: dto.order }),
            },
          }
        : {}),
    });
  }

  async banUser(id: number) {
    const user = await this.userAdminRepo.findOne(
      { id: id },
      { skipError: false },
    );
    return await this.userAdminRepo.update(
      { id: id },
      {
        is_banned: !user.is_banned,
      },
    );
  }
}
