import { AbstractEntity, SupportLanguages } from '@app/common';
import { Column, Entity, ManyToOne, Unique } from 'typeorm';
import { NewsCategoryEntity } from '../categories/entities/category.entity';
import { NewsGamesEntity } from '../games/entities/news-games.entity';
import { Exclude } from 'class-transformer';
import { NewsAuthor } from '../dto/news-validation.dto';

@Entity('news')
@Unique(['slug'])
export class NewsEntity extends AbstractEntity {
  //news text-contained block
  @Column({ nullable: false })
  title: string;

  @Column({ nullable: false })
  description: string;

  @Column({ type: 'text', nullable: false })
  @Exclude()
  text: string;

  @Column({ nullable: false })
  slug: string;

  //news images
  @Column({ nullable: false })
  @Exclude()
  main_image: string;

  @Column({ default: null })
  preview_image: string;

  //news utils
  @Column({ default: 0 })
  views: number;

  @Column({
    type: 'enum',
    enum: SupportLanguages,
    default: SupportLanguages.RU,
  })
  lang: SupportLanguages;

  //news SEO-optimization
  @Column({ default: null })
  @Exclude()
  seo_title: string;

  @Column({ default: null })
  @Exclude()
  seo_description: string;

  @Column({ type: 'varchar', array: true, nullable: false })
  @Exclude()
  seo_tags: string[];

  @Column({ type: 'jsonb', nullable: true, default: null })
  author: NewsAuthor;

  @ManyToOne(
    () => NewsCategoryEntity,
    (category: NewsCategoryEntity) => category.news,
    {
      onDelete: 'CASCADE',
    },
  )
  category: NewsCategoryEntity;

  @ManyToOne(() => NewsGamesEntity, (games: NewsGamesEntity) => games.news, {
    onDelete: 'CASCADE',
  })
  games: NewsGamesEntity;

  @Column({ type: 'timestamp', default: null })
  @Exclude()
  created_at: string;

  @Column({ type: 'timestamp', default: null })
  publish_at: string;
}
