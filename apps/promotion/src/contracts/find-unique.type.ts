import { PromotionEntity } from '../entities/promotion.entities';

export type PromotionDuplicateFields = Pick<
  PromotionEntity,
  'route_path' | 'lang' | 'file_name' | 'status'
>;
