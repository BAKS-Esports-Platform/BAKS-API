import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { CreateGameServerRegion } from '../@dto/create.dto';
import { PaginationDto } from '@app/common/contracts/pagination';
import { GameServerRegionService } from './region.service';
import { UpdateGameServerRegion } from '../@dto/update.dto';
import { JwtGuard } from '@app/common';
import { Permission } from '@app/common/guards/permission.guard';
import { ACCESS } from '@app/common/constants/applications-names.const';

@Controller('server/game-region')
export class GameServerRegionController {
  constructor(private readonly regionService: GameServerRegionService) {}

  @Post()
  @UseGuards(JwtGuard, Permission.options('servers', ACCESS.post))
  async create(@Body() mode: CreateGameServerRegion) {
    return await this.regionService.create(mode);
  }

  @Get()
  @UseGuards(JwtGuard, Permission.options('servers', ACCESS.get))
  async find_all(@Query() query: PaginationDto) {
    return await this.regionService.get_all(query);
  }

  @Patch(':id')
  @UseGuards(JwtGuard, Permission.options('servers', ACCESS.update))
  async update_region(
    @Param('id') id: string,
    @Body() updateRegion: UpdateGameServerRegion,
  ) {
    if (isNaN(+id)) {
      throw new BadRequestException('Invalid Identity.');
    }
    return await this.regionService.update_region(+id, updateRegion);
  }

  @Delete(':id')
  @UseGuards(JwtGuard, Permission.options('servers', ACCESS.delete))
  async delete_mode(@Param('id') id: string) {
    if (isNaN(+id)) {
      throw new BadRequestException('Invalid Identity.');
    }
    return await this.regionService.delete_region(+id);
  }
}
