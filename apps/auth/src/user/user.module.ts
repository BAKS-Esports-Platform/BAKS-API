import {
  LangModule,
  MicroservicesBootstrap,
  UserOrmModule,
  registerQueues,
} from '@app/common';
import { Module } from '@nestjs/common';
import { ClientsModule } from '@nestjs/microservices';
import { UserSetsRepository } from './repositories/profile.repository';
import { UserRatingRepository } from './repositories/user-rating.repository';
import { UserRepository } from './repositories/user.repository';
import { UserController } from './user.controller';
import { UserService } from './user.service';
import { SessionModule } from '@ws/session';

@Module({
  imports: [
    UserOrmModule,
    ClientsModule.registerAsync(
      registerQueues([
        MicroservicesBootstrap.Names.NOTIFICATION_SERVICE,
        MicroservicesBootstrap.Names.SOCIAL_SERVICE,
        MicroservicesBootstrap.Names.RATING_SERVICE,
      ]),
    ),
    LangModule,
    SessionModule,
  ],
  controllers: [UserController],
  providers: [
    UserService,
    UserRepository,
    UserSetsRepository,
    UserRatingRepository,
  ],
  exports: [UserService],
})
export class UserModule {}
