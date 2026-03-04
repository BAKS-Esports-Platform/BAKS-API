import {
  UseFilters,
  UsePipes,
  ValidationError,
  ValidationPipe,
  applyDecorators,
} from '@nestjs/common';
import { WebsocketExceptionsFilter } from '../filters/ws.exaption';
import { WsException } from '@nestjs/websockets';
import { ErrorTypeEnum } from '../dto/error/error.type';

export function SocketIOValidation() {
  return applyDecorators(
    UseFilters(new WebsocketExceptionsFilter()),
    UsePipes(
      new ValidationPipe({
        exceptionFactory(validationErrors: ValidationError[] = []) {
          if (this.isDetailedOutputDisabled) {
            return new WsException('Wrong data.');
          }
          const errors = this.flattenValidationErrors(validationErrors);
          throw new WsException({
            type: ErrorTypeEnum.validation,
            message: errors,
          });
        },
      }),
    ),
  );
}
