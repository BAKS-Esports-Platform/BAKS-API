import { PartialType } from '@nestjs/mapped-types';
import { PromotionCreateDto } from './promotion-create.dto';

export class PromotionUpdateDto extends PartialType(PromotionCreateDto) {}
