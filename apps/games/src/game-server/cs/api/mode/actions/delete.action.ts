import { BadRequestException, Injectable } from '@nestjs/common';
import { ServerExternalConfigService } from '../../../server_external/services/server-external-mode.service';
import { GameServerModeRepository } from '../../../repositories/mode.repository';

@Injectable()
export class DeleteConfigService {
  constructor(
    private readonly externalConfig: ServerExternalConfigService,
    private readonly modeRepository: GameServerModeRepository,
  ) {}

  public async delete_config(id: number) {
    const mode = await this.modeRepository.findOne(
      { id: id },
      {
        skipError: true,
      },
    );
    if (!mode) {
      throw new BadRequestException(`Mode not found.`);
    }
    return await this.externalConfig.game_config_delete(
      mode.name,
      async (res) => {
        if (res.status) {
          return await this.modeRepository.remove({ id: mode.id });
        }
        return res;
      },
    );
  }
}
