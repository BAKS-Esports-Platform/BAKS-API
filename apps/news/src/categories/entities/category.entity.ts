import { AbstractEntity, SupportLanguages } from '@app/common';
import { Column, Entity, OneToMany, Unique } from 'typeorm';
import { NewsEntity } from '../../entities/news.entity';
import { Exclude } from 'class-transformer';

@Entity('news-category')
@Unique(['slug'])
export class NewsCategoryEntity extends AbstractEntity {
  @Column({ nullable: false })
  name: string;

  @OneToMany(() => NewsEntity, (news: NewsEntity) => news.category, {
    onDelete: 'CASCADE',
  })
  news: NewsEntity[];

  @Column({ nullable: false })
  slug: string;

  @Column({
    type: 'enum',
    enum: SupportLanguages,
    default: SupportLanguages.RU,
  })
  lang: SupportLanguages;

  @Column({ type: 'timestamp', default: null })
  @Exclude()
  created_at: Date;
}
