import { AbstractRepository } from '@app/common';
import { UserSetsEntity } from '@app/common/models/users-sets.entity';
import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class UserSetsRepository extends AbstractRepository<UserSetsEntity>(
  UserSetsEntity,
) {
  protected readonly logger = new Logger(UserSetsEntity.name);
}
