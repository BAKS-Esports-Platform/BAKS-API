import { Injectable } from '@nestjs/common';
import { CreateServerDto, IpDto } from './dto/create-server.dto';
import { CreateServerService } from './actions/create-server.service';
import { ServerStatusService } from './actions/server-status.service';
import { DeleteServerService } from './actions/delete-server.service';

@Injectable()
export class ServerService {
  constructor(
    private readonly createServerService: CreateServerService,
    private readonly serverStatusService: ServerStatusService,
    private readonly deleteServerService: DeleteServerService,
  ) {}

  async create(data: CreateServerDto) {
    return await this.createServerService.create_server(data);
  }

  async get_status(data: IpDto) {
    return await this.serverStatusService.get_status(data);
  }

  async delete_server(data: IpDto) {
    return await this.deleteServerService.delete_server(data);
  }
}
