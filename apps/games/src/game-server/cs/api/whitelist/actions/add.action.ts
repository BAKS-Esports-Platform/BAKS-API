import { BadRequestException, Injectable } from '@nestjs/common';
import { WhitelistDto } from '../dto/whitelist.dto';
import { ServerWhitelistRepository } from '../../../repositories/whitelist.repository';
import { ServerExternalWhitelistService } from '../../../server_external/services/server-external-whitelist.service';
import { CreateExternalWhitelistDto } from '../../../server_external/dto/create-whitelist.dto';

@Injectable()
export class AddWhitelistService {
  constructor(
    private readonly gameService: ServerExternalWhitelistService,
    private readonly whitelistRepository: ServerWhitelistRepository,
  ) {}

  public async add(data: WhitelistDto) {
    const steam_id = await this.whitelistRepository.findOne(
      {
        steam_id: data.steamId,
      },
      {
        skipError: true,
      },
    );
    if (steam_id) {
      throw new BadRequestException('Steam ID exist');
    }
    const payload: CreateExternalWhitelistDto = {
      steamIds: [data.steamId],
    };

    return await this.gameService.whitelist_add(payload, async (result) => {
      if (result.status) {
        await this.whitelistRepository.create({ steam_id: data.steamId });
      }
      return result;
    });
  }

  public async reAdd() {
    const steam_data = await this.whitelistRepository.repository
      .createQueryBuilder('all')
      .getMany();
    if (!steam_data) {
      throw new BadRequestException('Steam IDs not found');
    }
    const payload: CreateExternalWhitelistDto = {
      steamIds: steam_data.map((steam) => steam.steam_id),
    };

    return await this.gameService.whitelist_add(payload, async (result) => {
      return result;
    });
  }
}
