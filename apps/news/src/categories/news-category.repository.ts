import { AbstractRepository } from '@app/common';
import { Injectable, Logger } from '@nestjs/common';
import { NewsCategoryEntity } from './entities/category.entity';

@Injectable()
export class NewsCategoryRepoisitory extends AbstractRepository<NewsCategoryEntity>(
  NewsCategoryEntity,
) {
  protected readonly logger = new Logger(NewsCategoryRepoisitory.name);
}
