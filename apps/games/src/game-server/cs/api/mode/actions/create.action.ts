import { BadRequestException, Injectable } from '@nestjs/common';
import { ServerExternalConfigService } from '../../../server_external/services/server-external-mode.service';
import { GameServerModeRepository } from '../../../repositories/mode.repository';
import { CreateGameServerMode } from '../../@dto/create.dto';
import { CreateExternalConfigDto } from '../../../server_external/dto/create-config.dto';

@Injectable()
export class CreateConfigService {
  constructor(
    private readonly externalConfig: ServerExternalConfigService,
    private readonly modeRepository: GameServerModeRepository,
  ) {}

  public async create_config(data: CreateGameServerMode) {
    const mode = await this.modeRepository.findOne(
      { name: data.name },
      {
        skipError: true,
      },
    );
    if (mode) {
      throw new BadRequestException(`Mode ${mode.name} exist.`);
    }
    const payload: CreateExternalConfigDto = {
      type: data.name,
      data: data.rpc_settings,
    };
    return await this.externalConfig.game_config_add(payload, async (res) => {
      if (res.status) {
        await this.modeRepository.create(data);
      }
      return res;
    });
  }
}
