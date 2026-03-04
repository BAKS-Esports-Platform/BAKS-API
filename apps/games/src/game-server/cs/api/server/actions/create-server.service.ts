import { BadRequestException, Injectable } from '@nestjs/common';
import { ServerRepository } from '../../../repositories/server.repository';
import { GameServerRegionRepository } from '../../../repositories/region.repository';
import { CreateExternalServerDto } from '../../../server_external/dto/create-server.dto';
import { ServerExternalService } from '../../../server_external/services/server-external.service';
import { CreateServerDto } from '../dto/create-server.dto';
import { GameServerRegionEntity } from '../../../entities/region.entity';

@Injectable()
export class CreateServerService {
  constructor(
    private readonly serverRepository: ServerRepository,
    private readonly regionRepository: GameServerRegionRepository,
    private readonly serverExternalService: ServerExternalService,
  ) {}

  public async create_server(data: CreateServerDto) {
    const server_check_ip = await this.serverRepository.findOne(
      {
        ip: data.ip,
      },
      {
        skipError: true,
      },
    );

    if (server_check_ip) {
      throw new BadRequestException(`${data.ip} already exists.`);
    }

    const region = await this.regionRepository.findOne(
      { id: data.region as number },
      {
        skipError: true,
      },
    );

    if (!region) {
      throw new BadRequestException(`Region Not Found.`);
    }

    const payload: CreateExternalServerDto = {
      ip: data.ip,
      region: region.code,
    };
    return await this.serverExternalService.server_add(
      payload,
      async (result) => {
        if (!result.status) {
          throw new BadRequestException(result);
        }
        const payload = {
          ...data,
          region: region as GameServerRegionEntity,
        };
        return await this.serverRepository.create(payload);
      },
    );
  }
}
