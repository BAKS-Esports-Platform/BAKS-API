import { AbstractRepository } from '@app/common';
import { Injectable, Logger } from '@nestjs/common';
import { ServerEntity } from '../entities/servers.entity';

@Injectable()
export class ServerRepository extends AbstractRepository<ServerEntity>(
  ServerEntity,
) {
  private logger = new Logger(ServerRepository.name);
}
