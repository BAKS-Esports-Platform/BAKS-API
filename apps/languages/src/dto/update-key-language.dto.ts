import { PartialType } from '@nestjs/mapped-types';
import { AddLanguageDto } from './create-key-language.dto';

export class UpdateLanguageDto extends PartialType(AddLanguageDto) {}
