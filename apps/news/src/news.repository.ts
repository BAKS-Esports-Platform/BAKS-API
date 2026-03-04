import { AbstractRepository } from '@app/common';
import {
  ArrayDataDto,
  DataDto,
  DataMetaDto,
} from '@app/common/contracts/pagination';
import { Injectable, Logger } from '@nestjs/common';
import * as moment from 'moment';
import { I18nContext, I18nService } from 'nestjs-i18n';
import { NewsArticlePagination } from './dto/news-pagination.dto';
import { LastNewsDto } from './dto/query.dto';
import { NewsEntity } from './entities/news.entity';

@Injectable()
export class NewsRepoisitory extends AbstractRepository<NewsEntity>(
  NewsEntity,
) {
  constructor(private readonly i18nService: I18nService) {
    super();
  }
  protected readonly logger = new Logger(NewsRepoisitory.name);

  async findAllNews(
    pagination?: NewsArticlePagination,
    exclude = true,
  ): Promise<DataDto<NewsEntity>> {
    const newsQuery = this.repository
      .createQueryBuilder('news')
      .leftJoinAndSelect('news.category', 'category')
      .leftJoinAndSelect('news.games', 'games')
      .orderBy('news.publish_at', pagination.order)
      .skip(pagination.skip)
      .take(pagination.take);

    if (exclude) {
      newsQuery.andWhere('news.publish_at < :now', {
        now: moment().toISOString(),
      });
    }

    if (pagination.lang) {
      newsQuery.andWhere('news.lang = :lang', { lang: pagination.lang });
    } else {
      newsQuery.andWhere('news.lang = :lang', {
        lang: I18nContext.current().lang,
      });
    }

    if (pagination.filter) {
      for (const key in pagination.filter) {
        const value = pagination.filter[key];

        if (Array.isArray(value) && value.length > 0) {
          newsQuery.andWhere(`${key} IN (:...${key})`, { [key]: value });
        } else if (
          !Array.isArray(value) &&
          value !== undefined &&
          value !== null
        ) {
          newsQuery.andWhere(`${key} = :${key}`, { [key]: value });
        }
      }
    }

    if (pagination.search) {
      newsQuery.andWhere(
        '(news.title ILIKE :search OR news.description ILIKE :description)',
        {
          search: `%${pagination.search}%`,
          description: `%${pagination.search}%`,
        },
      );
    }

    if (pagination.dateFrom && pagination.dateTo) {
      const _dateFrom = moment(pagination.dateFrom).toDate();
      const _dateTo = moment(pagination.dateTo).toDate();
      newsQuery.andWhere('news.publish_at between :dateFrom and :dateTo', {
        dateFrom: _dateFrom,
        dateTo: _dateTo,
      });
    } else if (pagination.dateFrom && !pagination.dateTo) {
      const _dateFrom = moment(pagination.dateFrom).toDate();
      newsQuery.andWhere('news.publish_at >= :dateFrom', {
        dateFrom: _dateFrom,
      });
    } else if (pagination.dateTo && !pagination.dateFrom) {
      const _dateTo = moment(pagination.dateTo).toDate();
      const _dateFrom = new Date();
      newsQuery.andWhere('news.publish_at between :dateFrom and :dateTo', {
        dateFrom: _dateFrom,
        dateTo: _dateTo,
      });
    }
    const itemCount = await newsQuery.getCount();
    const { entities } = await newsQuery.getRawAndEntities();

    const newsMetaDto = new DataMetaDto({
      itemCount,
      dataOptionsDto: pagination,
    });

    return new DataDto<NewsEntity>(entities, newsMetaDto, exclude);
  }

  async findLastNews(
    quantity: number,
    query: LastNewsDto,
    lang: string,
  ): Promise<NewsEntity[]> {
    const db_query = this.repository
      .createQueryBuilder('news')
      .leftJoinAndSelect('news.category', 'category')
      .leftJoinAndSelect('news.games', 'games')
      .andWhere('news.publish_at < :now', {
        now: moment().toISOString(),
      })
      .andWhere('news.lang = :lang', {
        lang: I18nContext.current().lang,
      })
      .orderBy('news.id', 'DESC');

    db_query.andWhere('news.lang = :language', {
      language: lang,
    });

    if (query.category) {
      db_query.andWhere('category.slug = :category', {
        category: query.category,
      });
    }

    if (query.game) {
      db_query.andWhere('games.slug = :game', {
        game: query.game,
      });
    }
    const take_row = quantity > 10 ? 10 : quantity;
    const { entities } = await db_query.take(take_row).getRawAndEntities();
    const entities_exclude = new ArrayDataDto<NewsEntity>(entities);
    return entities_exclude.data;
  }
}
