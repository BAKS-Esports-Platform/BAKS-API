import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
  ValidationPipe,
  ValidationError,
} from '@nestjs/common';
import { WsException } from '@nestjs/websockets';
import { Observable } from 'rxjs';
import { WS_DTO_METADATA_KEY } from '../decorators/ws-dto.decorator';

@Injectable()
export class WsValidationInterceptor implements NestInterceptor {
  async intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Promise<Observable<any>> {
    if (context.getType() !== 'ws') {
      return next.handle();
    }

    const wsContext = context.switchToWs();
    const data = wsContext.getData();

    const dtoClass = Reflect.getMetadata(
      WS_DTO_METADATA_KEY,
      context.getClass().prototype,
      context.getHandler().name,
    );

    if (dtoClass) {
      const validationPipe = new ValidationPipe({
        transform: true,
        whitelist: true,
        forbidNonWhitelisted: true,
        exceptionFactory: (errors: ValidationError[]) => {
          const formattedErrors = errors.map((error) => ({
            field: error.property,
            errors: Object.values(error.constraints || {}),
          }));

          return new WsException({
            message: 'Validation failed',
            errors: formattedErrors,
          });
        },
      });

      try {
        await validationPipe.transform(data, {
          type: 'body',
          metatype: dtoClass,
        });
      } catch (error) {
        if (error instanceof WsException) {
          throw error;
        }
        throw new WsException(`Validation failed: ${error.message}`);
      }
    }

    return next.handle();
  }
}
