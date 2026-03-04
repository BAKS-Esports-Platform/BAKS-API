import { IsArray, IsObject } from 'class-validator';
import { DataMetaDto } from './data-meta.dto';
import { instanceToPlain } from 'class-transformer';

export class DataDto<T> {
  @IsArray()
  data: T[];

  meta: DataMetaDto;

  constructor(data: T[], meta: DataMetaDto, tranform = true) {
    this.data = tranform ? (instanceToPlain(data) as T[]) : data;
    this.meta = meta;
  }
}

export class OneDataDto<T> {
  @IsObject()
  data: T;

  constructor(data: T, tranform = true) {
    this.data = tranform ? (instanceToPlain(data) as T) : data;
  }
}

export class ArrayDataDto<T> {
  @IsArray()
  data: T[];

  constructor(data: T[], tranform = true) {
    this.data = tranform ? (instanceToPlain(data) as T[]) : data;
  }
}
