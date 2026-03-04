import { AbstractRepository } from '@app/common';
import { Injectable, Logger } from '@nestjs/common';
import { ServerGlobalWhitelistEntity } from '../entities/whitelist.entity';

@Injectable()
export class ServerWhitelistRepository extends AbstractRepository<ServerGlobalWhitelistEntity>(
  ServerGlobalWhitelistEntity,
) {
  private logger = new Logger(ServerWhitelistRepository.name);
}
