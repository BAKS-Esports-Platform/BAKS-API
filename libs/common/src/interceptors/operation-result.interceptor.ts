import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  HttpStatus,
  InternalServerErrorException,
  Optional,
  HttpException,
} from '@nestjs/common';
import { I18nService, I18nContext } from 'nestjs-i18n';
import { Observable, throwError } from 'rxjs';
import { map, catchError } from 'rxjs/operators';

export interface OperationStatusOptions {
  showData?: boolean;
  successKey?: string;
  failKey?: string;
  useI18n?: boolean;
}

export interface OperationResult {
  status: boolean;
  message: string;
  errorr?: unknown;
  data?: unknown;
}

@Injectable()
export class OperationStatus<T = unknown>
  implements NestInterceptor<T, OperationResult>
{
  protected options: OperationStatusOptions = {
    showData: true,
    successKey: 'messages.OPERATION_SUCCESS',
    failKey: 'messages.OPERATION_FAILED',
    useI18n: true,
  };

  constructor(@Optional() protected readonly i18nService?: I18nService) {}

  intercept(
    context: ExecutionContext,
    next: CallHandler<T>,
  ): Observable<OperationResult> {
    const { showData, successKey, failKey, useI18n } = this.options;
    const canTranslate = Boolean(useI18n && this.i18nService);
    const lang = canTranslate ? I18nContext.current().lang : 'en';

    return next.handle().pipe(
      map((data) => {
        let successMessage = successKey || 'Operation completed successfully';
        if (canTranslate) {
          successMessage = String(this.i18nService.t(successKey, { lang }));
        } else if (successKey === 'messages.OPERATION_SUCCESS') {
          successMessage = 'Operation completed successfully';
        }

        return {
          status: true,
          message: successMessage,
          data: showData ? data : undefined,
        };
      }),
      catchError((err) => {
        // 🛑 Pass through validation errors and other non-500 errors
        if (
          err instanceof HttpException &&
          err.getStatus() !== HttpStatus.INTERNAL_SERVER_ERROR
        ) {
          return throwError(() => err); // Let global filters handle these
        }

        // Handle only 500 errors (Internal Server Errors)
        let failMessage = failKey || 'Operation failed';
        if (canTranslate) {
          failMessage = String(this.i18nService.t(failKey, { lang }));
        } else if (failKey === 'messages.OPERATION_FAILED') {
          failMessage = 'Operation failed';
        }

        return throwError(
          () =>
            new InternalServerErrorException({
              status: false,
              message: failMessage,
              errorr:
                err instanceof Error
                  ? { name: err.name, message: err.message }
                  : err,
            }),
        );
      }),
    );
  }

  public static options<U = unknown>(
    customOptions: OperationStatusOptions,
  ): new (i18nService?: I18nService) => OperationStatus<U> {
    @Injectable()
    class OperationStatusWithOptions extends OperationStatus<U> {
      constructor(@Optional() i18nService?: I18nService) {
        super(i18nService);
        this.options = { ...this.options, ...customOptions };
      }
    }
    return OperationStatusWithOptions;
  }
}
