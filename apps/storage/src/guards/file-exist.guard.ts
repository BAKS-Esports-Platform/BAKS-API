import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { plainToClass } from 'class-transformer';
import { validate } from 'class-validator';
import { StorageRepository } from '../repository/storage.repository';
import { RabitMQStorage } from '../dto/storage-rabitmq.dto';

@Injectable()
export class FileExist implements CanActivate {
  constructor(private readonly storageRepo: StorageRepository) {}
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    console.log(request);
    if (!request?.body?.file_name || !request?.user) {
      return false;
    }
    const rpc_expose: RabitMQStorage = plainToClass(
      RabitMQStorage,
      request.body,
      {
        excludeExtraneousValues: true,
      },
    );
    const errors = await validate(rpc_expose);
    if (errors.length > 0) {
      return false;
    }
    return await this.storageRepo.getExistFile(rpc_expose);
  }
}
