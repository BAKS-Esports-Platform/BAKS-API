import { OmitType, PartialType } from '@nestjs/mapped-types';
import { AddToStorageDto } from './add-to-storage.dto';

export class UpdateInStorageDto extends PartialType(
  OmitType(AddToStorageDto, ['file_name', 'file_path']),
) {}
