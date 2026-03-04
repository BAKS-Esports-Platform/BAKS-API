import { BadRequestException, Injectable } from '@nestjs/common';
import { GameServerModeRepository } from '../../../repositories/mode.repository';
import { PaginationDto } from '@app/common/contracts/pagination';
import { ServerExternalConfigService } from '../../../server_external/services/server-external-mode.service';

@Injectable()
export class GetConfigService {
  constructor(
    private readonly externalConfig: ServerExternalConfigService,
    private readonly modeRepository: GameServerModeRepository,
  ) {}

  public async get_internal_config(pagination: PaginationDto) {
    return await this.modeRepository.findAll(pagination);
  }

  public async get_external_config(id: number) {
    const mode = await this.modeRepository.findOne(
      { id: id },
      {
        skipError: true,
      },
    );
    if (!mode) {
      throw new BadRequestException(`Mode not found.`);
    }
    return await this.externalConfig.game_config_get(mode.name);
  }
}
