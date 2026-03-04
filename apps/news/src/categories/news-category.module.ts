import { MicroservicesBootstrap, registerQueues } from '@app/common';
import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LoggerModule } from 'nestjs-pino';
import { NewsCategoryEntity } from './entities/category.entity';
import { NewsCategoryController } from './news-category.controller';
import { NewsCategoryRepoisitory } from './news-category.repository';
import { NewsCategoryService } from './news-category.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([NewsCategoryEntity]),
    LoggerModule,
    ClientsModule.registerAsync(
      registerQueues([MicroservicesBootstrap.Names.AUTH_SERVICE]),
    ),
  ],
  controllers: [NewsCategoryController],
  providers: [NewsCategoryService, NewsCategoryRepoisitory],
  exports: [NewsCategoryService],
})
export class NewsCategoryModule {}
