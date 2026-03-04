import { DataMetaDtoParameters } from '../interfaces/data-meta-params.interface';

export class DataMetaDto {
  readonly page: number;

  readonly take: number;

  readonly itemCount: number;

  readonly pageCount: number;

  readonly hasPreviousPage: boolean;

  readonly hasNextPage: boolean;

  constructor({ dataOptionsDto, itemCount }: DataMetaDtoParameters) {
    this.page = dataOptionsDto.page;
    this.take = dataOptionsDto.take;
    this.itemCount = itemCount;
    this.pageCount = Math.ceil(this.itemCount / this.take);
    this.hasPreviousPage = this.page > 1;
    this.hasNextPage = this.page < this.pageCount;
  }
}
