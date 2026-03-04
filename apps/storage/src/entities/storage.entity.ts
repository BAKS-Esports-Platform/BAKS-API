import { AbstractEntity } from '@app/common';
import { Exclude } from 'class-transformer';
import { Column, Entity } from 'typeorm';
import { FileAuthor } from '../interfaces/author.interface';

@Entity('storage')
export class StorageEntity extends AbstractEntity {
  @Column({ nullable: false })
  @Exclude()
  file_path: string;

  @Column({ nullable: false })
  file_name: string;

  @Column({ type: 'varchar', length: 15, array: true, nullable: true })
  file_tags: string[];

  @Column({ type: 'jsonb', nullable: true })
  author: FileAuthor;

  @Column({ nullable: true, length: 100, default: null })
  custom_comment: string;

  @Column({ type: 'timestamp', default: null })
  created_at: Date;
}
