import {
  DockerApplications,
  applications,
} from '@app/common/constants/applications-names.const';
import { IsIn, IsInt, IsString, Max, Min } from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';

export class PayloadPermissionAddClass {
  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.TRANSLATED', {
      prop: 'const.RESOURCE',
    }),
  })
  @IsIn([...applications], {
    message: i18nValidationMessage('validation.NOT_ENUM.TRANSLATED', {
      prop: 'const.RESOURCE',
      message: [...applications].join(', '),
    }),
  })
  resource: DockerApplications;

  @IsInt({
    message: i18nValidationMessage('validation.NOT_NUMBER.TRANSLATED', {
      prop: 'const.ACCESS',
    }),
  })
  @Min(0, {
    message: i18nValidationMessage('validation.MIN.TRANSLATED', {
      prop: 'const.ACCESS',
    }),
  })
  @Max(8, {
    message: i18nValidationMessage('validation.MAX.TRANSLATED', {
      prop: 'const.ACCESS',
    }),
  })
  access: number;
}
