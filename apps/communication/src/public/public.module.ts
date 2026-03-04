import { Module } from '@nestjs/common';
import { PublicService } from './public.service';
import { PublicGateway } from './public.gateway';

@Module({
  providers: [PublicGateway, PublicService],
  exports: [PublicService],
})
export class PublicGatewayModule {}
