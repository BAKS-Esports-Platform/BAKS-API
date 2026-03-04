import { Module } from '@nestjs/common';
import { AccessPermissionController } from './access_permission.controller';
import { AccessPermissionService } from './access_permission.service';
import { AccessPermissionRepo } from './repository/access_permission.repository';

@Module({
  controllers: [AccessPermissionController],
  providers: [AccessPermissionService, AccessPermissionRepo],
})
export class AccessPermissionModule {}
