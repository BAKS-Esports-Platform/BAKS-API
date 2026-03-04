import { Module } from '@nestjs/common';
import { RequestsController } from './requests.controller';
import { RequestsService } from './requests.service';
import { UserOrmModule } from '@app/common';
import { RequestRepository } from './repository/request.repository';
import { RpcModule } from './rpc/rpc.module';

@Module({
  imports: [UserOrmModule, RpcModule],
  controllers: [RequestsController],
  providers: [RequestsService, RequestRepository],
  exports: [RequestsService],
})
export class RequestsModule {}
