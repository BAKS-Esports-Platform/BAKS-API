import { MicroservicesBootstrap, registerQueues } from '@app/common';
import { Module } from '@nestjs/common';
import { ClientsModule } from '@nestjs/microservices';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LoggerModule } from 'nestjs-pino';
import { NewsGamesEntity } from './entities/news-games.entity';
import { NewsGamesController } from './news-games.controller';
import { NewsGamesRepoisitory } from './news-games.repository';
import { NewsGamesService } from './news-games.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([NewsGamesEntity]),
    LoggerModule,
    ClientsModule.registerAsync(
      registerQueues([MicroservicesBootstrap.Names.AUTH_SERVICE]),
    ),
  ],
  controllers: [NewsGamesController],
  providers: [NewsGamesService, NewsGamesRepoisitory],
  exports: [NewsGamesService],
})
export class NewsGamesModule {}
