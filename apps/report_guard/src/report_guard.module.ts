import { DatabaseModule, LangModule, LoggerModule } from '@app/common';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import * as Joi from 'joi';
import { ReportRpcModule } from './@rpc/rpc.module';
import { ReportGuardEntity } from './entities/report_guard.entity';
import { ReportGuardController } from './report_guard.controller';
import { ReportGuardService } from './report_guard.service';
import { ReportGuardRepository } from './repository/report_guard.repository';
import { RpcReportService } from './@rpc/rpc.service';
import { ScheduleModule } from '@nestjs/schedule';
import { BullModule } from '@nestjs/bull';
import { TicketProcesingProcessor } from './queue/ticket-pointer.processor';
import { ReportScheduleService } from './report_schedule.service';

@Module({
  imports: [
    ScheduleModule.forRoot(),
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: Joi.object({
        DB_HOST: Joi.string().required(),
        DB_PORT: Joi.number().required(),
        DB_USERNAME: Joi.string().required(),
        DB_PASSWORD: Joi.string().required(),
        DB_DATABASE: Joi.string().required(),

        RABBITMQ_URI: Joi.string().required(),
      }),
    }),
    BullModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        redis: configService.get('REDIS_URL'),
      }),
    }),
    BullModule.registerQueue({
      name: 'ticket-processing',
    }),
    DatabaseModule,
    TypeOrmModule.forFeature([ReportGuardEntity]),
    LoggerModule,
    ReportRpcModule,
    LangModule,
  ],
  controllers: [ReportGuardController],
  providers: [
    ReportGuardService,
    ReportScheduleService,
    ReportGuardRepository,
    RpcReportService,
    TicketProcesingProcessor,
  ],
})
export class ReportGuardModule {}
