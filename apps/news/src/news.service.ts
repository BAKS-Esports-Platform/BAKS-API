/* eslint-disable prettier/prettier */
import { OneDataDto } from '@app/common/contracts/pagination';
import { Injectable } from '@nestjs/common';
import { NewsArticlePagination } from './dto/news-pagination.dto';
import { LastNewsDto } from './dto/query.dto';
import { NewsEntity } from './entities/news.entity';
import { NewsRepoisitory } from './news.repository';

@Injectable()
export class NewsService {
  constructor(private readonly newsRepository: NewsRepoisitory) {}

  async findAll(query: NewsArticlePagination) {
    return await this.newsRepository.findAllNews(query);
  }

  async findOneBySlug(slug: string) {
    const article = await this.newsRepository.findOne(
      { slug: slug },
      {
        skipError: true,
        relations: ['games', 'category'],
      },
    );
    if (!article.views || article.views === null) {
      article.views = 0;
    }
    await this.newsRepository.update(
      { id: article.id },
      { views: article.views + 1 },
    );
    const info = new OneDataDto<NewsEntity>(article, false);
    return info.data;
  }

  async findOneId(id: number) {
    return await this.newsRepository.findOne({
      id: id,
    });
  }

  async findLast(
    quantity: number,
    query: LastNewsDto,
    lang: string,
  ): Promise<NewsEntity[]> {
    return await this.newsRepository.findLastNews(quantity, query, lang);
  }
}
