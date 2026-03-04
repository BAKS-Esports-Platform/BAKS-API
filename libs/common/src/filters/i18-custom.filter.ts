import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  ValidationError,
} from '@nestjs/common';
import { I18nValidationException, I18nContext } from 'nestjs-i18n';
import { formatI18nErrors } from 'nestjs-i18n/dist/utils';

@Catch(I18nValidationException)
export class I18nValidationExceptionCustomFilter implements ExceptionFilter {
  constructor(private readonly options = { detailedErrors: true }) {}

  catch(exception: I18nValidationException, host: ArgumentsHost) {
    const i18n = I18nContext.current();
    const httpResponse = host.switchToHttp().getResponse();
    const translatedErrors = formatI18nErrors(
      exception.errors ?? [],
      i18n.service,
      {
        lang: i18n.lang,
      },
    );

    switch (host.getType<string>()) {
      case 'http':
        httpResponse.status(exception.getStatus()).json({
          statusCode: exception.getStatus(),
          message: exception.getResponse(),
          errors: this.collectAllConstraintMessages(translatedErrors),
        });
        break;

      case 'graphql':
        exception.errors = this.collectAllConstraintMessages(
          translatedErrors,
        ) as any;
        return exception;

      default:
        return exception;
    }
  }

  /**
   * Recursively collects all constraint messages from ValidationErrors,
   * including children, and flattens them into a string array.
   */
  private collectAllConstraintMessages(
    validationErrors: ValidationError[],
  ): string[] {
    const messages: string[] = [];

    for (const error of validationErrors) {
      if (error.constraints) {
        messages.push(...Object.values(error.constraints));
      }
      if (error.children && error.children.length > 0) {
        messages.push(...this.collectAllConstraintMessages(error.children));
      }
    }

    return messages;
  }
}
