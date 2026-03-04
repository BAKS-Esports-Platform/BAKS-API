import { IsEnum } from 'class-validator';
import { ErrorTypeEnum } from './error.type';

export class ErrorEventDto {
  @IsEnum(ErrorTypeEnum)
  type: ErrorTypeEnum;

  message: string | string[];

  sessions?: string[];

  constructor(
    type: ErrorTypeEnum,
    message: string | string[],
    sessions?: string[],
  ) {
    this.type = type;
    this.message = message;
    if (sessions) {
      this.sessions = sessions;
    }
  }
}
