import { JwtGuard } from '@app/common';
import { PaginationDto } from '@app/common/contracts/pagination';
import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ConfigCsvDto,
  ConfigIdDto,
  CreateGameServerMode,
} from '../@dto/create.dto';
import { GameServerModeService } from './mode.service';
import { FileStorageExistGuard } from '@app/common/guards/storage-fille-exist.guard';
import { Permission } from '@app/common/guards/permission.guard';
import { ACCESS } from '@app/common/constants/applications-names.const';

@Controller('server/game-mode')
export class GameServerModeController {
  constructor(private readonly modeService: GameServerModeService) {}

  @Post()
  @UseGuards(JwtGuard, Permission.options('servers', ACCESS.post))
  @UseGuards(JwtGuard)
  async create(@Body() mode: CreateGameServerMode) {
    return await this.modeService.create(mode);
  }

  @Get()
  @UseGuards(JwtGuard, Permission.options('servers', ACCESS.get))
  @UseGuards(JwtGuard)
  async find_all(@Query() query: PaginationDto) {
    return await this.modeService.get_all(query);
  }

  @Get(':id')
  @UseGuards(JwtGuard, Permission.options('servers', ACCESS.getRaw))
  @UseGuards(JwtGuard)
  async get_config_external(@Param() data: ConfigIdDto) {
    return await this.modeService.get_external_config(+data.id);
  }

  @Delete(':id')
  @UseGuards(JwtGuard, Permission.options('servers', ACCESS.delete))
  @UseGuards(JwtGuard)
  async delete_mode(@Param('id') id: string) {
    if (isNaN(+id)) {
      throw new BadRequestException('Invalid Identity.');
    }
    return await this.modeService.delete_mode(+id);
  }

  @Post('parse-csv')
  @UseGuards(JwtGuard, Permission.options('servers', ACCESS.manage))
  @UseGuards(JwtGuard, FileStorageExistGuard)
  async parse_csv(@Body() data: ConfigCsvDto) {
    return await this.modeService.parse_csv(data);
  }
}
