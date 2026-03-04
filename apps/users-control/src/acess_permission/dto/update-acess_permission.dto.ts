import { PartialType } from '@nestjs/mapped-types';
import { CreateAcessPermissionDto } from './create-acess_permission.dto';

export class UpdateAcessPermissionDto extends PartialType(
  CreateAcessPermissionDto,
) {}
