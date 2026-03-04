import { NotFoundException } from '@nestjs/common';
import { I18nContext, I18nService } from 'nestjs-i18n';
import { PostFindStrategy } from '../../strategy.interface';

export class SkipErrorStrategy<TEntity>
  implements PostFindStrategy<TEntity, 'skipError'>
{
  constructor(private readonly i18nService: I18nService) {}
  key = 'skipError' as const;

  async postProcess(
    entries: TEntity | null,
    value?: boolean,
  ): Promise<TEntity | null> {
    if (!value && !entries) {
      throw new NotFoundException(
        this.i18nService.t('errors.LIB_ONE_NOT_FOUND', {
          lang: I18nContext.current().lang,
        }),
      );
    }
    return entries;
  }
}
