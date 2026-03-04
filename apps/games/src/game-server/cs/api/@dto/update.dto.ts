import { PartialType } from '@nestjs/mapped-types';
import { CreateGameServerRegion } from './create.dto';

export class UpdateGameServerRegion extends PartialType(
  CreateGameServerRegion,
) {}
