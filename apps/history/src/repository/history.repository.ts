import { AbstractRepository, HistoryEntity } from '@app/common';
import { Injectable } from '@nestjs/common';

@Injectable()
export class HistoryRepoisitory extends AbstractRepository<HistoryEntity>(
  HistoryEntity,
) {}
