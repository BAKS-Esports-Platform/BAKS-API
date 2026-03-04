import { Global, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FriendlistEntity } from '../friendlist.entity';
import { BlacklistEntity } from '../blacklist.entity';
import { UserEntity } from '../user.entity';
import { RequestEntity } from '../request.entity';
import { UserSetsEntity } from '../users-sets.entity';
import { RatingEntity } from '../rating.entity';
import { HistoryEntity } from '../history.entity';
import { PermissionEntity } from '../permission.entity';

@Global()
@Module({
  imports: [
    TypeOrmModule.forFeature([
      UserEntity,
      PermissionEntity,
      UserSetsEntity,
      BlacklistEntity,
      FriendlistEntity,
      RequestEntity,
      RatingEntity,
      HistoryEntity,
    ]),
  ],
  exports: [
    TypeOrmModule.forFeature([
      UserEntity,
      PermissionEntity,
      RatingEntity,
      UserSetsEntity,
      BlacklistEntity,
      FriendlistEntity,
      RequestEntity,
      HistoryEntity,
    ]),
  ],
})
export class UserOrmModule {}
