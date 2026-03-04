import {
  BadRequestException,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Inject,
  Injectable,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { Observable, catchError, map } from 'rxjs';
import { MicroservicesBootstrap } from '../bootstrap';

@Injectable()
export class FileStorageExistGuard implements CanActivate {
  constructor(
    @Inject(MicroservicesBootstrap.Names.STORAGE_SERVICE)
    private readonly storageClient: ClientProxy,
  ) {}

  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const request = context.switchToHttp().getRequest();
    const user = request.user;
    if (!user) {
      throw new ForbiddenException('Identity not found');
    }
    return this.storageClient
      .send('check_file_exist', {
        body: request.body,
        user: user,
        rpc: true,
      })
      .pipe(
        map(() => {
          return true;
        }),
        catchError(() => {
          throw new BadRequestException('File not exist in server storage');
        }),
      );
  }
}
