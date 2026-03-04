import {
  DataDto,
  OneDataDto,
  PaginationDto,
} from '@app/common/contracts/pagination';
import { FindOptionsWhere, Repository } from 'typeorm';
import { QueryDeepPartialEntity } from 'typeorm/query-builder/QueryPartialEntity';
import {
  AbstractFindOneOptions,
  AbstractFindOptions,
  AbstractUpdateOptions,
} from './methods/abstract-options.interface';

/**
 * Interface for a generic repository that includes standard methods like
 * findOne, findAll, create, update, and remove for interacting with entities.
 */
export interface IRepository<T> {
  readonly repository: Repository<T>;

  /**
   * Finds a single entity by a query. If the entity is not found and skip_error is false,
   * a NotFoundException is thrown.
   * @param query - The query used to find the entity.
   * @param options - Update query for request.
   * @returns The found entry.
   */
  findOne: <K extends keyof T>(
    query: FindOptionsWhere<T>,
    options?: Partial<AbstractFindOneOptions<T, K>>,
  ) => Promise<T>;

  /**
   * Finds a single entity by a query. If the entity is not found and skip_error is false,
   * a NotFoundException is thrown.
   * @param query - The query used to find the entity.
   * @param options -  Update query for request.
   * @returns The found entries.
   */
  findAll: <K extends keyof T>(
    pagination: PaginationDto,
    options?: Partial<AbstractFindOptions<T, K>>,
  ) => Promise<DataDto<T>>;

  /**
   * Creates a new entity in the repository.
   * @param dto - The data transfer object used to create the new entity.
   * @returns The newly created entity.
   */
  create: (dto: Omit<T, 'id'>) => Promise<T>;

  /**
   * Updates an entity in the repository based on the query and DTO values provided.
   * Validates if the fields are allowed for update.
   * @param query - The query to identify the entity.
   * @param dto - The partial entity data to update.
   * @param options - Options to load during the update.
   * @returns The updated entity.
   */
  update: <K extends keyof T>(
    query: FindOptionsWhere<T>,
    update: QueryDeepPartialEntity<T>,
    options?: Partial<AbstractUpdateOptions<T, K>>,
  ) => Promise<T>;

  /**
   * Removes an entity based on the query provided.
   * If the entity is not found, it throws a NotFoundException.
   * @param query - The query to identify the entity to remove.
   * @returns The removed entity.
   */
  remove: (query: FindOptionsWhere<T>) => Promise<T>;
}
