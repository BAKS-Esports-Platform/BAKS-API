import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { CreateCategoryDto } from './dto/create-category.dto';
import { NewsCategoryEntity } from './entities/category.entity';
import { NewsCategoryRepoisitory } from './news-category.repository';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { I18nContext, I18nService } from 'nestjs-i18n';
import { PaginationDto } from '@app/common/contracts/pagination';
import { slug } from '@app/common/utils/slugify.utils';

@Injectable()
export class NewsCategoryService {
  constructor(
    private readonly newsCategoryRepoisitory: NewsCategoryRepoisitory,
    private readonly i18nService: I18nService,
  ) {}

  async findDublicate(name: string): Promise<NewsCategoryEntity> {
    const dublicate = await this.newsCategoryRepoisitory.findOne(
      {
        name: name,
      },
      {
        skipError: true,
      },
    );
    if (dublicate) {
      throw new BadRequestException(
        this.i18nService.t('errors.DUBLICATE', {
          args: { object_tran: 'errors.GAME', dublicate: dublicate.name },
          lang: I18nContext.current().lang,
        }),
      );
    }
    return dublicate;
  }

  async createCategory(
    createCategoryDto: CreateCategoryDto,
  ): Promise<NewsCategoryEntity> {
    await this.findDublicate(createCategoryDto.name);
    const some_slug = await slug<NewsCategoryEntity>(
      createCategoryDto.name,
      this.newsCategoryRepoisitory.repository,
    );
    try {
      return this.newsCategoryRepoisitory.create({
        ...createCategoryDto,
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
    return await this.newsCategoryRepoisitory.findAll(pagination);
  }

  async findOne(slug: string) {
    try {
      return await this.newsCategoryRepoisitory.findOne({ slug: slug });
    } catch (e) {
      throw new NotFoundException(
        this.i18nService.t('errors.NOT_FOUND', {
          args: { object_tran: 'errors.CATEGORY', request: `slug: ${slug}` },
          lang: I18nContext.current().lang,
        }),
      );
    }
  }

  async findOneId(id: number) {
    try {
      return await this.newsCategoryRepoisitory.findOne({
        id: id,
      });
    } catch (e) {
      throw new NotFoundException(
        this.i18nService.t('errors.NOT_FOUND', {
          args: { object_tran: 'errors.CATEGORY', request: `ID: ${id}` },
          lang: I18nContext.current().lang,
        }),
      );
    }
  }

  async update(id: number, updateCategoryDto: UpdateCategoryDto) {
    const updated = await this.newsCategoryRepoisitory.findOne({ id: id });
    if (updateCategoryDto.name && updated.name != updateCategoryDto.name) {
      await this.findDublicate(updateCategoryDto.name);
    }
    return await this.newsCategoryRepoisitory.update(
      { id: id },
      updateCategoryDto,
    );
  }

  async remove(id: number) {
    try {
      return await this.newsCategoryRepoisitory.remove({ id: id });
    } catch (e) {
      throw new BadRequestException(
        this.i18nService.t('errors.BAD_REQUEST', {
          args: {
            operation: 'CATEGORY DELETE',
            object_res: `ID:${id}`,
          },
          lang: I18nContext.current().lang,
        }),
      );
    }
  }
}
