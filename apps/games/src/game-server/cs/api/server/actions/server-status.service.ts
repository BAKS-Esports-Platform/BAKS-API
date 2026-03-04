import { Injectable } from '@nestjs/common';
import { IpDto } from '../dto/create-server.dto';
import { ServerExternalService } from '../../../server_external/services/server-external.service';

@Injectable()
export class ServerStatusService {
  constructor(private readonly serverExternalService: ServerExternalService) {}

  public async get_status(payload: IpDto) {
    return await this.serverExternalService.server_status(payload.ip);
  }
}
