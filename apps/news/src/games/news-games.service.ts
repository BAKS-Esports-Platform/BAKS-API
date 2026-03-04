import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import * as fs from 'fs';
import { NewsGamesRepoisitory } from './news-games.repository';
import { NewsGamesEntity } from './entities/news-games.entity';
import { CreateGamesDto } from './dto/create-games.dto';
import { UpdateGamesDto } from './dto/update-games.dto';
import { I18nService, I18nContext } from 'nestjs-i18n';
import { PaginationDto } from '@app/common/contracts/pagination';
import { slug } from '@app/common/utils/slugify.utils';

@Injectable()
export class NewsGamesService {
  constructor(
    private readonly newsGamesRepoisitory: NewsGamesRepoisitory,
    private readonly i18nService: I18nService,
  ) {}

  async findDublicate(gamesDto: CreateGamesDto | UpdateGamesDto) {
    const dublicate = await this.newsGamesRepoisitory.findOne(
      {
        name: gamesDto.name,
      },
      {
        skipError: true,
      },
    );
    if (dublicate && gamesDto.lang === dublicate.lang) {
      throw new BadRequestException(
        this.i18nService.t('errors.DUBLICATE', {
          args: { object_tran: 'errors.GAME', dublicate: dublicate.name },
          lang: I18nContext.current().lang,
        }),
      );
    }
  }

  async create(createGamesDto: CreateGamesDto): Promise<NewsGamesEntity> {
    await this.findDublicate(createGamesDto);
    const some_slug = await slug<NewsGamesEntity>(
      createGamesDto.name,
      this.newsGamesRepoisitory.repository,
    );
    // if (!fs.existsSync(createGamesDto.image)) {
    //   throw new BadRequestException(
    //     this.i18nService.t('errors.IMAGE_NOT_EXIST', {
    //       lang: I18nContext.current().lang,
    //     }),
    //   );
    // }
    try {
      return await this.newsGamesRepoisitory.create({
        ...createGamesDto,
        created_at: new Date(),
        news: null,
        slug: some_slug,
      });
    } catch (e) {
      throw new BadRequestException(
        this.i18nService.t('errors.BAD_REQUEST_DEF', {
          lang: I18nContext.current().lang,
        }),
      );
    }
  }

  async findAll(pagination: PaginationDto) {
    return await this.newsGamesRepoisitory.findAll(pagination);
  }

  async findOne(slug: string) {
    const game = await this.newsGamesRepoisitory.findOne(
      {
        slug: slug,
      },
      {
        skipError: true,
      },
    );
    if (!game) {
      throw new NotFoundException(
        this.i18nService.t('errors.NOT_FOUND', {
          args: { object_tran: 'errors.GAME', request: `slug: ${slug}` },
          lang: I18nContext.current().lang,
        }),
      );
    }
    return game;
  }

  async findOneId(id: number) {
    const game = await this.newsGamesRepoisitory.findOne(
      {
        id: id,
      },
      {
        skipError: true,
      },
    );
    if (!game) {
      throw new NotFoundException(
        this.i18nService.t('errors.NOT_FOUND', {
          args: { object_tran: 'errors.GAME', request: `ID: ${id}` },
          lang: I18nContext.current().lang,
        }),
      );
    }
    return game;
  }

  async update(id: number, updateGamesDto: UpdateGamesDto) {
    const updated = await this.newsGamesRepoisitory.findOne({ id: id });
    if (updateGamesDto.name && updated.name != updateGamesDto.name) {
      await this.findDublicate(updateGamesDto);
    }
    return await this.newsGamesRepoisitory.update({ id: id }, updateGamesDto);
  }

  async remove(id: number) {
    try {
      return await this.newsGamesRepoisitory.remove({ id: id });
    } catch (e) {
      throw new BadRequestException(
        this.i18nService.t('errors.BAD_REQUEST', {
          args: {
            operation: 'GAME DELETE',
            object_res: `ID:${id}`,
          },
          lang: I18nContext.current().lang,
        }),
      );
    }
  }
}
