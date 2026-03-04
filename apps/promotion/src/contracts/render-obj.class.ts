import { IsRecordOfTypes } from '@app/common/decorators/object-records.decorator';
import { IsOptional } from 'class-validator';

export class OptionObj {
  @IsOptional()
  @IsRecordOfTypes(['string', 'number', 'boolean'])
  addOptions?: Record<string, unknown>;
}
