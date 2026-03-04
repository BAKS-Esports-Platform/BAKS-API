import {
  registerDecorator,
  ValidationOptions,
  ValidationArguments,
} from 'class-validator';
import { SocialMedia } from '../data-types';

export function IsValidSocialLink(
  property: string,
  validationOptions?: ValidationOptions,
) {
  return function (object: object, propertyName: string) {
    registerDecorator({
      name: 'IsValidSocialLink',
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints: [property], // Pass the property name as a constraint
      validator: {
        validate(value: any, args: ValidationArguments) {
          // Get the social media property from the object using the provided property name
          const socialMedia: SocialMedia = (args.object as any)[
            args.constraints[0]
          ];
          // Validate the link based on the social media platform
          switch (socialMedia) {
            case SocialMedia.facebook:
              return value.includes('facebook.com');
            case SocialMedia.twitter:
              return value.includes('twitter.com');
            case SocialMedia.instagram:
              return value.includes('instagram.com');
            case SocialMedia.linkedin:
              return value.includes('linkedin.com');
            case SocialMedia.snapchat:
              return value.includes('snapchat.com');
            case SocialMedia.youtube:
              return value.includes('youtube.com');
            case SocialMedia.tiktok:
              return value.includes('tiktok.com');
            case SocialMedia.pinterest:
              return value.includes('pinterest.com');
            case SocialMedia.reddit:
              return value.includes('reddit.com');
            case SocialMedia.whatsapp:
              return value.includes('@') || /^\+?[0-9()-\s]+$/.test(value);
            case SocialMedia.telegram:
              return value.includes('@') || /^\+?[0-9()-\s]+$/.test(value);
            case SocialMedia.wechat:
              return value.includes('@') || /^\+?[0-9()-\s]+$/.test(value);
            case SocialMedia.viber:
              return value.includes('@') || /^\+?[0-9()-\s]+$/.test(value);
            case SocialMedia.skype:
              return value.includes('@') || /^\+?[0-9()-\s]+$/.test(value);
            case SocialMedia.discord:
              return value.includes('discord.gg');
            default:
              return true;
          }
        },
        defaultMessage(validationArguments?: ValidationArguments): string {
          return `$property link must be a valid ${validationArguments?.object[validationArguments?.constraints[0]]} link`;
        },
      },
    });
  };
}
