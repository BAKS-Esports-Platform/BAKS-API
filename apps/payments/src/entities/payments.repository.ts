import { AbstractRepository } from '@app/common';
import { Injectable, Logger } from '@nestjs/common';
import { PaymentsEntity } from './payments.entity';

@Injectable()
export class PaymentsRepository extends AbstractRepository<PaymentsEntity>(
  PaymentsEntity,
) {
  protected readonly logger = new Logger(PaymentsRepository.name);
}
