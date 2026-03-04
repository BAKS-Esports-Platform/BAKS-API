import { BadRequestException, Injectable } from '@nestjs/common';
import { CreateGameServerRegion } from '../@dto/create.dto';
import { PaginationDto } from '@app/common/contracts/pagination';
import { GameServerRegionRepository } from '../../repositories/region.repository';
import { UpdateGameServerRegion } from '../@dto/update.dto';

@Injectable()
export class GameServerRegionService {
  constructor(private readonly regionRepository: GameServerRegionRepository) {}

  async create(mode: CreateGameServerRegion) {
    const check = await this.regionRepository.findOne(
      { code: mode.code },
      {
        skipError: true,
      },
    );
    if (check) {
      throw new BadRequestException(`${mode.name} - region exist`);
    }
    return await this.regionRepository.create(mode);
  }

  async get_all(query: PaginationDto) {
    return await this.regionRepository.findAll(query);
  }

  async update_region(id: number, updateRegion: UpdateGameServerRegion) {
    if (updateRegion.code) {
      const check = await this.regionRepository.findOne(
        { code: updateRegion.code },
        {
          skipError: true,
        },
      );
      if (check && check.id != id) {
        throw new BadRequestException(`${updateRegion.name} - region exist`);
      }
    }
    return await this.regionRepository.update({ id: id }, updateRegion);
  }

  async delete_region(id: number) {
    return await this.regionRepository.remove({ id: id });
  }
}
