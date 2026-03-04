import { UserEntity } from '@app/common';
import { DockerApplications } from '@app/common/constants/applications-names.const';

export interface GroupedPermissions {
  user: UserEntity;
  permissions: CheckPermOption[];
}

export interface CheckPermOption {
  resource: DockerApplications;
  access: number;
}
