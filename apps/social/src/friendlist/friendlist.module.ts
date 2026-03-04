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
import { BlacklistRepository } from '../repository/blacklist.repository';
import { FriendlistRepository } from '../repository/friendlist.repository';
import { UserRepository } from '../repository/user.repository';
import { RemoveService } from './actions/remove.service';
import { FriendlistController } from './friendlist.controller';
import { FriendlistService } from './friendlist.service';
import { RequestsModule } from '../requests/requests.module';

@Module({
  imports: [
    ClientsModule.registerAsync(
      registerQueues([
        MicroservicesBootstrap.Names.AUTH_SERVICE,
        MicroservicesBootstrap.Names.COMMUNICATION_SERVICE,
      ]),
    ),
    TypeOrmModule.forFeature([UserEntity, BlacklistEntity, FriendlistEntity]),
    RequestsModule,
  ],
  controllers: [FriendlistController],
  providers: [
    FriendlistService,
    BlacklistRepository,
    UserRepository,
    FriendlistRepository,
    RemoveService,
  ],
  exports: [FriendlistRepository, FriendlistService, RemoveService],
})
export class FriendlistModule {}
