import { AbstractRepository } from '@app/common';
import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { LanguagesEntity } from '../entities/languages.entity';
import { LanguagePaginationDto } from '../dto/languages-pagination.dto';
import { DataDto, DataMetaDto } from '@app/common/contracts/pagination';
import { I18nContext, I18nService } from 'nestjs-i18n';

@Injectable()
export class LanguagesRepository extends AbstractRepository<LanguagesEntity>(
  LanguagesEntity,
) {
  constructor(private readonly i18nService: I18nService) {
    super();
  }
  protected readonly logger = new Logger(LanguagesEntity.name);

  async findAllFilter(
    pagination: LanguagePaginationDto,
  ): Promise<DataDto<LanguagesEntity>> {
    const entityQuery = this.repository
      .createQueryBuilder('entity')
      .orderBy('entity.id', pagination.order)
      .skip(pagination.skip)
      .take(pagination.take);

    if (pagination.key) {
      entityQuery.andWhere('entity.key LIKE :key', {
        key: `%${pagination.key}%`,
      });
    }

    if (pagination.status) {
      entityQuery.andWhere('entity.status = :status', {
        status: pagination.status,
      });
    }

    if (pagination.search) {
      entityQuery.andWhere(
        '(entity.ru ILIKE :ru OR entity.en ILIKE :en OR entity.comment ILIKE :comment OR entity.key ILIKE :key)',
        {
          ru: `%${pagination.search}%`,
          en: `%${pagination.search}%`,
          key: `%${pagination.search}%`,
          comment: `%${pagination.search}%`,
        },
      );
    }

    const itemCount = await entityQuery.getCount();
    const { entities } = await entityQuery.getRawAndEntities();

    const StorageMetaDto = new DataMetaDto({
      itemCount,
      dataOptionsDto: pagination,
    });

    return new DataDto<LanguagesEntity>(entities, StorageMetaDto);
  }
}
