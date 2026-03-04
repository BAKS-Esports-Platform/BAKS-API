import { IsEnum, IsOptional } from 'class-validator';
import { SupportLanguages } from '@app/common/languages';
import { UserPreference } from '@app/common/data-types/interfaces/user-preference.interface';
import { i18nValidationMessage } from 'nestjs-i18n';

export class UserPreferenceDto {
  @IsOptional()
  @IsEnum(UserPreference.Sound, {
    message: i18nValidationMessage('validation.NOT_ENUM.TRANSLATED', {
      prop: 'const.PREF_SOUND',
      message: Object.values(UserPreference.Sound).toString(),
    }),
  })
  sound?: UserPreference.Sound;

  @IsOptional()
  @IsEnum(SupportLanguages, {
    message: i18nValidationMessage('validation.NOT_ENUM.TRANSLATED', {
      prop: 'const.PREF_LANGUAGE',
      message: Object.values(SupportLanguages).toString(),
    }),
  })
  language?: SupportLanguages;

  @IsOptional()
  @IsEnum(UserPreference.Theme, {
    message: i18nValidationMessage('validation.NOT_ENUM.TRANSLATED', {
      prop: 'const.PREF_THEME',
      message: Object.values(UserPreference.Theme).toString(),
    }),
  })
  theme?: UserPreference.Theme;
}
