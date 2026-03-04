import { Global, Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PaymentsEntity } from './payments.entity';
import { PaymentsRepository } from './payments.repository';

@Global()
@Module({
  imports: [TypeOrmModule.forFeature([PaymentsEntity])],
  providers: [PaymentsRepository],
  exports: [PaymentsRepository],
})
export class EntityRegisterModule {}
