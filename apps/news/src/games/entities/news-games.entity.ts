import { AbstractEntity, SupportLanguages } from '@app/common';
import { Column, Entity, OneToMany, Unique } from 'typeorm';
import { NewsEntity } from '../../entities/news.entity';
import { Exclude } from 'class-transformer';

@Entity('news-games')
@Unique(['slug'])
export class NewsGamesEntity extends AbstractEntity {
  @Column({ nullable: true })
  name: string;

  @Column({ length: 150, nullable: true, default: null })
  description: string;

  @OneToMany(() => NewsEntity, (news: NewsEntity) => news.games, {
    onDelete: 'CASCADE',
  })
  news: NewsEntity[];

  @Column({ nullable: false, unique: true })
  slug: string;

  @Column({
    type: 'enum',
    enum: SupportLanguages,
    default: SupportLanguages.RU,
  })
  lang: SupportLanguages;

  @Column({ nullable: false })
  image: string;

  @Column({ nullable: true, default: null })
  tag_color: string;

  @Column({ nullable: true, default: null })
  tag_text_color: string;

  @Column({ type: 'timestamp', default: null })
  @Exclude()
  created_at: Date;
}
