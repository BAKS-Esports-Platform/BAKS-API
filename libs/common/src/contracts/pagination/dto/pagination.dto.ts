import { Json } from '@app/common/decorators';
import { Type } from 'class-transformer';
import { IsEnum, IsInt, IsOptional, Max, Min } from 'class-validator';

export enum Order {
  ASC = 'ASC',
  DESC = 'DESC',
}

export class PaginationDto {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @IsOptional()
  readonly page?: number = 1;

  @IsOptional()
  @IsEnum(Order)
  readonly order?: Order = Order.ASC;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  @IsOptional()
  readonly take?: number = 20;

  @IsOptional()
  filter: Record<string, string>;

  // @IsOptional()
  // @IsString()
  // group: string;

  get skip(): number {
    return (this.page - 1) * this.take;
  }
}
