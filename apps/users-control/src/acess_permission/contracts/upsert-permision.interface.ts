import { DockerApplications } from '@app/common/constants/applications-names.const';

export interface UpsertPermission {
  user: {
    id: number;
  };
  resource: DockerApplications;
  access: number;
}
