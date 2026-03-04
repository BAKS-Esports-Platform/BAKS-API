import { AbstractRepository } from '@app/common';
import { Injectable, Logger } from '@nestjs/common';
import { NewsGamesEntity } from './entities/news-games.entity';

@Injectable()
export class NewsGamesRepoisitory extends AbstractRepository<NewsGamesEntity>(
  NewsGamesEntity,
) {
  protected readonly logger = new Logger(NewsGamesRepoisitory.name);
}
