import { AbstractEntity } from '@app/common';
import { Column, Entity, Index } from 'typeorm';

export enum KeyStatus {
  undef = 'not_used',
  dev = 'dev_server',
  prod = 'prod_server',
}

@Entity('languages')
export class LanguagesEntity extends AbstractEntity {
  @Index('key1-idx', { unique: true })
  @Column({ nullable: false, unique: true })
  key: string;

  @Column({ nullable: true, default: null })
  ru: string;

  @Column({ nullable: true, default: null })
  en: string;

  @Column({ nullable: false })
  author: number;

  @Column({ nullable: true, default: null })
  comment: string;

  @Column({ nullable: true, default: null })
  csv_res: string;

  @Column({ nullable: true, default: KeyStatus.undef })
  status: KeyStatus;

  @Column({ type: 'timestamp', nullable: true })
  edited_at: Date;
}
