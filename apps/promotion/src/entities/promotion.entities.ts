import { AbstractEntity } from '@app/common';
import { Column, Entity, Index } from 'typeorm';
import { OptionObj } from '../contracts/render-obj.class';

export enum KeyStatus {
  undef = 'not_used',
  dev = 'dev_server',
  prod = 'prod_server',
}
@Index(
  'unique_promo_route_lang_file_status',
  ['route_path', 'lang', 'file_name', 'status'],
  { unique: true },
)
@Entity('promotion')
export class PromotionEntity extends AbstractEntity {
  @Index('route-path-promo-idx')
  @Column({ nullable: false })
  route_path: string;

  @Column({ nullable: false, default: 'en' })
  lang: string;

  @Column({ nullable: false })
  file_name: string;

  @Column({
    type: 'enum',
    enum: KeyStatus,
    nullable: false,
    default: KeyStatus.undef,
  })
  status?: KeyStatus;

  @Column({ type: 'jsonb', nullable: true, default: null })
  options?: OptionObj;

  @Column({ type: 'timestamp', nullable: true })
  edited_at: Date;
}
