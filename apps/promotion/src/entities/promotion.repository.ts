import { Injectable, Logger } from '@nestjs/common';
import { PromotionEntity } from './promotion.entities';
import { AbstractRepository } from '@app/common';
import { I18nService } from 'nestjs-i18n';

@Injectable()
export class PromotionRepository extends AbstractRepository<PromotionEntity>(
  PromotionEntity,
) {
  protected readonly logger = new Logger(PromotionEntity.name);
  private readonly i18nService: I18nService;
}
