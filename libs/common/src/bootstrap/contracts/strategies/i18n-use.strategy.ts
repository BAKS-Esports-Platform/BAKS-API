import { I18nValidationExceptionCustomFilter } from '@app/common';
import { NestExpressApplication } from '@nestjs/platform-express';
import { I18nValidationPipe } from 'nestjs-i18n';
import { BootstrapOptions } from '../bootstrap';
import { BootstrapStrategy, I18nBootstrapOptions } from './interfaces';

export class I18nUseStrategy
  implements BootstrapStrategy<I18nBootstrapOptions>
{
  key: keyof BootstrapOptions = 'i18nOptions';
  requiresStartup = false;

  setup(app: NestExpressApplication, value: I18nBootstrapOptions): void {
    app.useGlobalFilters(
      new I18nValidationExceptionCustomFilter(value.filterOptions),
    );
    app.useGlobalPipes(new I18nValidationPipe(value.pipeOptions));
  }
}
