import {
  BlacklistEntity,
  MicroservicesBootstrap,
  UserEntity,
  registerQueues,
} from '@app/common';
import { FriendlistEntity } from '@app/common/models/friendlist.entity';
import { Module } from '@nestjs/common';
import { ClientsModule } from '@nestjs/microservices';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FriendlistModule } from '../friendlist/friendlist.module';
import { BlacklistRepository } from '../repository/blacklist.repository';
import { UserRepository } from '../repository/user.repository';
import { BlacklistController } from './blacklist.controller';
import { BlacklistService } from './blacklist.service';

@Module({
  imports: [
    ClientsModule.registerAsync(
      registerQueues([
        MicroservicesBootstrap.Names.AUTH_SERVICE,
        MicroservicesBootstrap.Names.COMMUNICATION_SERVICE,
      ]),
    ),
    TypeOrmModule.forFeature([UserEntity, BlacklistEntity, FriendlistEntity]),
    FriendlistModule,
  ],
  controllers: [BlacklistController],
  providers: [BlacklistService, BlacklistRepository, UserRepository],
  exports: [BlacklistRepository, BlacklistService],
})
export class BlacklistModule {}
