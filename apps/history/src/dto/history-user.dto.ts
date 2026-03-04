import { PaginationDto } from "@app/common/contracts/pagination";
import { IsNotEmpty, IsString } from "class-validator";
import { i18nValidationMessage } from "nestjs-i18n";

export class UserHistoryDto extends PaginationDto{
    @IsString({
      message: i18nValidationMessage('validation.NOT_STRING.DEFAULT'),
    })
    @IsNotEmpty({
      message: i18nValidationMessage('validation.NOT_EMPTY.DEFAULT'),
    })
    slug: string;
  }