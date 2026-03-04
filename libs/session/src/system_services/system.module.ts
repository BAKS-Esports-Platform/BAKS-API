import { Global, Module } from '@nestjs/common';
import { DisconnectSystemService } from './disconnect.service';
import { OnGateway } from '../gateway/on.gateway';

@Global()
@Module({
  imports: [],
  providers: [DisconnectSystemService, OnGateway],
  exports: [DisconnectSystemService],
})
export class SystemModule {}
