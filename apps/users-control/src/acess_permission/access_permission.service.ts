import { Injectable } from '@nestjs/common';
import { CheckPermOption } from './contracts/grouped-permission.interface';
import { CreateAcessPermissionDto } from './dto/create-acess_permission.dto';
import { AccessPermAllDto } from './dto/pagination-access_permission.dto';
import { AccessPermissionRepo } from './repository/access_permission.repository';

@Injectable()
export class AccessPermissionService {
  constructor(private readonly accessRepo: AccessPermissionRepo) {}

  async upsert(createDto: CreateAcessPermissionDto) {
    const { user_id, permission } = createDto;

    const permissionsToUpsert = permission.map((perm) => ({
      user: { id: user_id },
      resource: perm.resource,
      access: perm.access,
    }));

    return await this.accessRepo.upsertMany(permissionsToUpsert);
  }

  async findAll(query?: AccessPermAllDto) {
    const parsedUsers: number[] = JSON.parse(query.users_id ?? '[]');
    const uniqueSortedGames = parsedUsers.length
      ? Array.from(new Set(parsedUsers)).sort()
      : undefined;
    return await this.accessRepo.getPermissionsGroupedByUser(uniqueSortedGames);
  }

  async findUserPermission(
    user_id: number,
    permission: CheckPermOption = { resource: 'system', access: 8 },
  ): Promise<boolean> {
    const findAccess = await this.accessRepo.findUserAccessLevel(
      user_id,
      permission.resource,
    );
    return permission.access <= findAccess;
  }
}
