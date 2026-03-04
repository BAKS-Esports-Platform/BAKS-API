import { AbstractRepository, MicroApp } from '@app/common';
import { DataDto, DataMetaDto } from '@app/common/contracts/pagination';
import { Injectable, Logger } from '@nestjs/common';
import { getPathByType } from 'apps/storage/@utils/type-to-path.utils';
import { plainToClass } from 'class-transformer';
import * as moment from 'moment';
import { FileAuthorDto } from '../dto/author-storage.dto';
import {
  AdminStoragePagination,
  AdminTagsPagination,
} from '../dto/storage-pagination.dto';
import { StorageEntity } from '../entities/storage.entity';
import { FileAuthor, ResourceEnum } from '../interfaces/author.interface';
import { RabitMQStorage } from '../dto/storage-rabitmq.dto';

@Injectable()
export class StorageRepository extends AbstractRepository<StorageEntity>(
  StorageEntity,
) {
  protected readonly logger = new Logger(StorageRepository.name);
  async findAllAmdin(
    pagination: AdminStoragePagination,
  ): Promise<DataDto<StorageEntity>> {
    const entityQuery = this.repository
      .createQueryBuilder('entity')
      .orderBy('entity.id', pagination.order)
      .skip(pagination.skip)
      .take(pagination.take);

    if (pagination.author) {
      const author_obj: FileAuthorDto = JSON.parse(pagination.author);
      const plain_obf = plainToClass(FileAuthorDto, author_obj, {
        excludeExtraneousValues: true,
      });
      entityQuery.andWhere('entity.author @> :searchAuthor', {
        searchAuthor: plain_obf,
      });
    }

    if (pagination.type) {
      pagination.type = getPathByType(pagination.type);
      entityQuery.andWhere('entity.file_path = :path', {
        path: pagination.type,
      });
    }

    if (pagination.tags) {
      const tags = pagination.tags.split(',');
      entityQuery.andWhere('entity.file_tags @> :filter', {
        filter: tags,
      });
    }
    if (pagination.search) {
      entityQuery.andWhere('(entity.file_name ILIKE :search)', {
        search: `%${pagination.search}%`,
      });
    }

    if (pagination.dateFrom && pagination.dateTo) {
      const _dateFrom = moment(pagination.dateFrom).toDate();
      const _dateTo = moment(pagination.dateTo).toDate();
      entityQuery.andWhere('entity.created_at between :dateFrom and :dateTo', {
        dateFrom: _dateFrom,
        dateTo: _dateTo,
      });
    } else if (pagination.dateFrom && !pagination.dateTo) {
      const _dateFrom = moment(pagination.dateFrom).toDate();
      entityQuery.andWhere('entity.created_at >= :dateFrom', {
        dateFrom: _dateFrom,
      });
    } else if (pagination.dateTo && !pagination.dateFrom) {
      const _dateTo = moment(pagination.dateTo).toDate();
      const _dateFrom = new Date();
      entityQuery.andWhere('entity.created_at between :dateFrom and :dateTo', {
        dateFrom: _dateFrom,
        dateTo: _dateTo,
      });
    }
    const itemCount = await entityQuery.getCount();
    const { entities } = await entityQuery.getRawAndEntities();

    const StorageMetaDto = new DataMetaDto({
      itemCount,
      dataOptionsDto: pagination,
    });

    return new DataDto<StorageEntity>(entities, StorageMetaDto, false);
  }

  async findEntryApp(author: Partial<FileAuthor>) {
    return await this.repository
      .createQueryBuilder('entity')
      .where('entity.author @> :author', {
        author: { ...author },
      })
      .getOne();
  }

  async findIndentity(file: string, author: FileAuthor) {
    return await this.repository
      .createQueryBuilder('entity')
      .where('entity.file_name = :name', { name: file })
      .andWhere('entity.author @> :author', {
        author: author,
      })
      .getOne();
  }

  async getRawTags(query: AdminTagsPagination) {
    const tagsQuery = this.repository.createQueryBuilder('entity');
    if (query.type) {
      query.type = getPathByType(query.type);
      tagsQuery.andWhere('entity.file_path = :path', { path: query.type });
    }
    if (query.tags) {
      const tags = query.tags.split(',');
      tagsQuery.andWhere('entity.file_tags @> :filter', { filter: tags });
    }
    return await tagsQuery
      .select('DISTINCT unnest(entity.file_tags)', 'tag')
      .getRawMany();
  }

  async getExistFile(body_data: RabitMQStorage) {
    const tagsQuery = this.repository
      .createQueryBuilder('entity')
      .where('entity.file_name = :name', { name: body_data.file_name });

    if (body_data.resource) {
      tagsQuery.andWhere('entity.author @> :author', {
        author: {
          resource: body_data.resource,
        },
      });
    }
    if (body_data.type) {
      const type_res = getPathByType(body_data.type);
      tagsQuery.andWhere('entity.file_path = :path', { path: type_res });
    }
    return await tagsQuery.getExists();
  }
}
