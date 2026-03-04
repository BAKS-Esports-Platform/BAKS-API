import { BadRequestException, Injectable } from '@nestjs/common';
import { IpDto } from '../dto/create-server.dto';
import { ServerRepository } from '../../../repositories/server.repository';
import { ServerExternalService } from '../../../server_external/services/server-external.service';

@Injectable()
export class DeleteServerService {
  constructor(
    private readonly serverRepository: ServerRepository,
    private readonly serverExternalService: ServerExternalService,
  ) {}

  public async delete_server(payload: IpDto) {
    const server = await this.serverRepository.findOne(
      { ip: payload.ip },
      {
        skipError: true,
      },
    );
    if (!server) {
      throw new BadRequestException({
        status: false,
        message: 'Server not found.',
      });
    }
    return await this.serverExternalService.server_delete(
      payload.ip,
      async (result) => {
        if (!result.status) {
          throw new BadRequestException(result);
        }
        await this.serverRepository.remove(server);
        return result;
      },
    );
  }
}
