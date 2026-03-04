import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { MicroApp } from '@app/common/data-types/enums/microapp.enum';
import { Operation } from '../dto/add-to-storage.dto';
import { isOperationValid } from '../../@utils/app-operation.utils';

@Injectable()
export class OperationValidGuard implements CanActivate {
  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const request = context.switchToHttp().getRequest();
    const { app, type } = request.params;
    if (!app || !type) {
      throw new ForbiddenException('Less params for micro-app operation');
    }
    const microApp: MicroApp = app as MicroApp;
    const op: Operation = type as Operation;
    const check = isOperationValid(op, microApp);
    if (!check) {
      throw new ForbiddenException('Wrong params for micro-app operation');
    }
    return check;
  }
}
