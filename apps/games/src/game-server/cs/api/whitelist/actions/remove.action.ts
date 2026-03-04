import { BadRequestException, Injectable } from '@nestjs/common';
import { WhitelistDto } from '../dto/whitelist.dto';
import { ServerWhitelistRepository } from '../../../repositories/whitelist.repository';
import { CreateExternalWhitelistDto } from '../../../server_external/dto/create-whitelist.dto';
import { ServerExternalWhitelistService } from '../../../server_external/services/server-external-whitelist.service';

@Injectable()
export class RemoveWhitelistService {
  constructor(
    private readonly gameService: ServerExternalWhitelistService,
    private readonly whitelistRepository: ServerWhitelistRepository,
  ) {}

  public async remove(data: WhitelistDto) {
    const steam_id = await this.whitelistRepository.findOne(
      {
        steam_id: data.steamId,
      },
      {
        skipError: true,
      },
    );
    if (!steam_id) {
      throw new BadRequestException('Steam ID not found');
    }
    const payload: CreateExternalWhitelistDto = {
      steamIds: [data.steamId],
    };
    return await this.gameService.whitelist_delete(payload, async (result) => {
      if (result.status) {
        await this.whitelistRepository.remove({ steam_id: data.steamId });
      }
      return result;
    });
  }
}
