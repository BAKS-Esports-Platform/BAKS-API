import { UserEntity, slug } from '@app/common';
import { OneDataDto } from '@app/common/contracts/pagination';
import { BadRequestException, Injectable } from '@nestjs/common';
import { plainToClass } from 'class-transformer';
import * as moment from 'moment';
import { I18nContext, I18nService } from 'nestjs-i18n';
import { NewsCategoryService } from './categories/news-category.service';
import { CreateNewsDto, NewsEntityRelation } from './dto/create-news.dto';
import { NewsArticlePagination } from './dto/news-pagination.dto';
import { NewsAuthor } from './dto/news-validation.dto';
import { UpdateNewsDto } from './dto/update-news.dto';
import { NewsEntity } from './entities/news.entity';
import { NewsGamesService } from './games/news-games.service';
import { NewsRepoisitory } from './news.repository';

@Injectable()
export class NewsAdminService {
  constructor(
    private readonly newsRepository: NewsRepoisitory,
    private readonly newsCategoryService: NewsCategoryService,
    private readonly newsGamesService: NewsGamesService,
    private readonly i18nService: I18nService,
  ) {}

  async create(
    createNewsDto: CreateNewsDto,
    user: UserEntity,
  ): Promise<NewsEntity> {
    const news_slug = await slug<NewsEntity>(
      createNewsDto.title,
      this.newsRepository.repository,
    );
    const transformedObject: NewsAuthor = plainToClass(NewsAuthor, user, {
      excludeExtraneousValues: true,
    });
    if (!createNewsDto.publish_at) {
      createNewsDto.publish_at = moment().toISOString();
    }
    return await this.newsRepository.create({
      ...createNewsDto,
      category: await this.newsCategoryService.findOneId(
        createNewsDto.category_id,
      ),
      games: await this.newsGamesService.findOneId(createNewsDto.games_id),
      created_at: moment().toISOString(),
      slug: news_slug,
      author: transformedObject,
      views: 0,
    });
  }

  async findAllAdmin(query: NewsArticlePagination) {
    return await this.newsRepository.findAllNews(query, false);
  }

  async findOneAdminBySlug(slug: string) {
    const article = await this.newsRepository.findOne(
      { slug: slug },
      {
        skipError: false,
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

  async update(id: number, updateNewsDto: UpdateNewsDto) {
    await this.newsRepository.findOne({ id: id });
    const update_data = new NewsEntityRelation();
    if (updateNewsDto.category_id) {
      update_data.category = await this.newsCategoryService.findOneId(
        updateNewsDto.category_id,
      );
    }
    if (updateNewsDto.games_id) {
      const game = await this.newsGamesService.findOneId(
        updateNewsDto.games_id,
      );
      update_data.games = game;
    }
    return await this.newsRepository.update(
      { id: id },
      {
        ...updateNewsDto,
        ...update_data,
      },
      { relations: ['games', 'category'] },
    );
  }

  async remove(id: number) {
    try {
      return await this.newsRepository.remove({ id: id });
    } catch (e) {
      throw new BadRequestException(
        this.i18nService.t('errors.BAD_REQUEST', {
          args: {
            operation: 'NEWS DELETE',
            object_res: `ID:${id}`,
          },
          lang: I18nContext.current().lang,
        }),
      );
    }
  }
}
