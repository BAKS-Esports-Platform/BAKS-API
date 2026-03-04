import { IsEnum, IsNotEmpty, IsString } from 'class-validator';
import { SocialMedia } from '../enums/social-media.enum';
import { IsValidSocialLink } from '@app/common/decorators/social-link.decorator';
import { i18nValidationMessage } from 'nestjs-i18n';

export class SocialMediaUser {
  @IsEnum(SocialMedia, {
    message: i18nValidationMessage('validation.NOT_ENUM.TRANSLATED', {
      prop: 'validation.LIB_SOCIAL_SITE',
      message: Object.values(SocialMedia).toString(),
    }),
  })
  @IsNotEmpty({
    message: i18nValidationMessage('validation.NOT_EMPTY.TRANSLATED', {
      prop: 'validation.LIB_SOCIAL_SITE',
    }),
  })
  social: SocialMedia;

  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.TRANSLATED', {
      prop: 'validation.LIB_SOCIAL_SITE_LINK',
    }),
  })
  @IsValidSocialLink('social', {
    message: i18nValidationMessage('validation.NOT_SOCIAL_MEDIA', {}),
  })
  @IsNotEmpty({
    message: i18nValidationMessage('validation.NOT_EMPTY.TRANSLATED', {
      prop: 'validation.LIB_SOCIAL_SITE_LINK',
    }),
  })
  link: string;
}
