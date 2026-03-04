import {
  DataDto,
  DataMetaDto,
  PaginationDto,
} from '@app/common/contracts/pagination';
import {
  BadRequestException,
  Inject,
  Logger,
  NotFoundException,
  Type,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { EntityClassOrSchema } from '@nestjs/typeorm/dist/interfaces/entity-class-or-schema.type';
import { I18nContext, I18nService } from 'nestjs-i18n';
import { FindOptionsWhere, Repository, SelectQueryBuilder } from 'typeorm';
import { QueryDeepPartialEntity } from 'typeorm/query-builder/QueryPartialEntity';
import {
  IRepository,
  AbstractFindOneOptions,
  AbstractFindOptions,
  AbstractUpdateOptions,
} from './interfaces';
import {
  createFindOptionsStrategies,
  applyFindOptionsStrategies,
  createPostFindStrategies,
  applyPostProcessStrategies,
} from './options';

export function AbstractRepository<TEntity>(
  entity: EntityClassOrSchema,
): Type<IRepository<TEntity>> {
  class AbstractRepositoryHost {
    protected readonly logger: Logger;
    @Inject() private readonly i18nService: I18nService;
    @InjectRepository(entity) public readonly repository: Repository<TEntity>;

    async findOne(
      query: FindOptionsWhere<TEntity>,
      options?: Partial<AbstractFindOneOptions<TEntity>>,
    ) {
      const builder = this.repository.createQueryBuilder('entity').where(query);
      if (options) {
        const strategies = createFindOptionsStrategies<TEntity>();
        await applyFindOptionsStrategies(options, strategies, {
          builder,
          metadata: this.repository.metadata,
        });
      }
      let doc = await builder.getOne();
      const postStrategies = createPostFindStrategies<TEntity>(
        this.i18nService,
      );
      doc = await applyPostProcessStrategies(doc, options, postStrategies, {
        builder,
        metadata: this.repository.metadata,
      });
      return doc;
    }

    async findAll(
      pagination: PaginationDto,
      options?: Partial<AbstractFindOptions<TEntity>>,
    ): Promise<DataDto<TEntity>> {
      const builder = this.repository.createQueryBuilder('entity');
      this.applyFilters(builder, pagination.filter);
      if (options) {
        const strategies = createFindOptionsStrategies<TEntity>();
        await applyFindOptionsStrategies(options, strategies, {
          builder,
          metadata: this.repository.metadata,
        });
      }
      this.applyPagination(builder, pagination);
      const itemCount = await builder.getCount();
      const { entities } = await builder.getRawAndEntities();
      return new DataDto<TEntity>(
        entities,
        new DataMetaDto({ itemCount, dataOptionsDto: pagination }),
        options?.transform,
      );
    }

    async create(dto: TEntity): Promise<TEntity> {
      return await this.repository.save(dto);
    }

    async update(
      query: FindOptionsWhere<TEntity>,
      dto: QueryDeepPartialEntity<TEntity>,
      options?: Partial<AbstractUpdateOptions<TEntity>>,
    ): Promise<TEntity> {
      const document = (await this.repository.findOneBy(query)) as TEntity & {
        id: number;
      };
      const empty_dto: boolean = Object.keys(dto).length === 0;
      if (!document) {
        this.logger.warn('Document not found with id.');
        throw new NotFoundException(
          this.i18nService.t('errors.LIB_UPDATE_NOT_FOUND', {
            lang: I18nContext.current().lang,
          }),
        );
      }
      if (!document.hasOwnProperty('id') || empty_dto === true) {
        throw new BadRequestException(
          this.i18nService.t('errors.LIB_NOT_SUPPORTED', {
            lang: I18nContext.current().lang,
          }),
        );
      }
      const validDto: QueryDeepPartialEntity<TEntity> = {};
      for (const key of Object.keys(dto)) {
        const metadata = this.repository.metadata;
        if (metadata.findColumnWithPropertyName(key)) {
          validDto[key] = dto[key];
        }
      }
      if (Object.keys(validDto).length === 0) {
        throw new BadRequestException(
          this.i18nService.t('errors.LIB_NOT_SUPPORTED', {
            lang: I18nContext.current().lang,
          }),
        );
      }
      await this.repository.update(query, validDto);
      if (document.id) {
        return await this.findOne(
          { id: document.id } as FindOptionsWhere<TEntity> & { id: number },
          {
            skipError: true,
            ...options,
          },
        );
      }
      return await this.findOne(query, {
        skipError: true,
        ...options,
      });
    }

    async remove(query: FindOptionsWhere<TEntity>): Promise<TEntity> {
      const existing = await this.repository.findOneBy(query);
      if (!existing) {
        this.logger.warn('Document not found for removal.');
        throw new NotFoundException(
          this.i18nService.t('errors.LIB_REMOVE_NOT_FOUND', {
            lang: I18nContext.current().lang,
          }),
        );
      }
      return this.repository.remove(existing);
    }

    private applyFilters(
      builder: SelectQueryBuilder<TEntity>,
      filter?: Record<string, unknown>,
    ): void {
      if (!filter) return;
      for (const [k, v] of Object.entries(filter)) {
        const col = k.includes('.') ? k : `entity.${k}`;
        builder.andWhere(`${col} = :${k}`, { [k]: v });
      }
    }

    private applyPagination(
      builder: SelectQueryBuilder<TEntity>,
      pagination: PaginationDto,
    ): void {
      if (!Object.keys(builder.expressionMap.orderBys).length) {
        builder.orderBy('entity.id', pagination.order);
      }
      builder.skip(pagination.skip).take(pagination.take);
    }

    private buildValidDtoForUpdate(
      dto: QueryDeepPartialEntity<TEntity>,
    ): QueryDeepPartialEntity<TEntity> {
      const valid: QueryDeepPartialEntity<TEntity> = {};
      for (const k of Object.keys(dto)) {
        if (this.repository.metadata.findColumnWithPropertyName(k)) {
          valid[k] = dto[k];
        }
      }
      return valid;
    }
  }
  return AbstractRepositoryHost;
}
