import { AbstractRepository, PermissionEntity } from '@app/common';
import { Injectable, Logger } from '@nestjs/common';
import {
  CheckPermOption,
  GroupedPermissions,
} from '../contracts/grouped-permission.interface';
import { UpsertPermission } from '../contracts/upsert-permision.interface';
import { DockerApplications } from '@app/common/constants/applications-names.const';

@Injectable()
export class AccessPermissionRepo extends AbstractRepository<PermissionEntity>(
  PermissionEntity,
) {
  protected readonly logger = new Logger(AccessPermissionRepo.name);

  async upsertMany(data: UpsertPermission[]) {
    const upsert_permissions = await this.repository.upsert(data, {
      conflictPaths: ['user', 'resource'],
      skipUpdateIfNoValuesChanged: true,
    });
    return upsert_permissions.raw;
  }

  async getPermissionsGroupedByUser(
    query?: number[],
  ): Promise<GroupedPermissions[]> {
    const permissions = this.repository
      .createQueryBuilder('permission')
      .leftJoinAndSelect('permission.user', 'user')
      .select([
        'user.id',
        'user.nickname',
        'user.slug',
        'user.avatar',
        'user.email',
        'permission.id',
        'permission.access',
        'permission.resource',
      ])
      .andWhere('permission.access != :access', { access: 0 });
    if (query && query.length) {
      permissions.andWhere('user.id IN (:...users)', { users: query });
    }
    const groupedPerm = await permissions.getMany();

    const groupedMap = new Map<number | string, GroupedPermissions>();

    groupedPerm.forEach((permission) => {
      const userId = permission.user.id;
      if (!groupedMap.has(userId)) {
        groupedMap.set(userId, { user: permission.user, permissions: [] });
      }
      groupedMap.get(userId)!.permissions.push({
        resource: permission.resource,
        access: permission.access,
      });
    });

    return Array.from(groupedMap.values());
  }

  async findUserAccessLevel(
    user_id: number,
    resource: DockerApplications,
  ): Promise<number> {
    const permission = await this.repository.findOne({
      where: {
        user: { id: user_id },
        resource,
      },
    });
    return permission?.access ?? 0;
  }
}
