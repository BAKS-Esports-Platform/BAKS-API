import { I18nValidationPipeOptions } from 'nestjs-i18n';

export interface I18nBootstrapOptions {
  filterOptions?: {
    detailedErrors: boolean;
  };
  pipeOptions?: I18nValidationPipeOptions;
}
