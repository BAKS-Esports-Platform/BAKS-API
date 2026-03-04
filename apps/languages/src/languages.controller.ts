import { CurrentUser, JwtGuard, UserEntity } from '@app/common';
import { FileStorageExistGuard } from '@app/common/guards/storage-fille-exist.guard';
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AddLanguageDto, ParseCSVDto } from './dto/create-key-language.dto';
import { LanguagePaginationDto } from './dto/languages-pagination.dto';
import { UpdateLanguageDto } from './dto/update-key-language.dto';
import { KeyStatus } from './entities/languages.entity';
import { LanguagesService } from './languages.service';
import { Permission } from '@app/common/guards/permission.guard';
import { ACCESS } from '@app/common/constants/applications-names.const';

@Controller('languages-control')
export class LanguagesController {
  constructor(private readonly languagesService: LanguagesService) {}

  @Post()
  @UseGuards(JwtGuard, Permission.options('languages', ACCESS.post))
  async create(
    @Body() addLanguageDto: AddLanguageDto,
    @CurrentUser() user: UserEntity,
  ) {
    addLanguageDto.author = user.id;
    return this.languagesService.create(addLanguageDto);
  }

  @Post('csv')
  @UseGuards(
    JwtGuard,
    FileStorageExistGuard,
    Permission.options('languages', ACCESS.manage),
  )
  async createFromCSV(
    @Body() parseCSVDto: ParseCSVDto,
    @CurrentUser() user: UserEntity,
  ) {
    parseCSVDto.author = user.id;
    return this.languagesService.createFromCSV(parseCSVDto);
  }

  @Get()
  @UseGuards(JwtGuard, Permission.options('languages', ACCESS.get))
  getAll(@Query() query: LanguagePaginationDto) {
    return this.languagesService.getAll(query);
  }

  @Put('upload/:server')
  @UseGuards(JwtGuard, Permission.options('languages', ACCESS.super))
  uploadJson(@Param('server') server: KeyStatus.dev | KeyStatus.prod) {
    return this.languagesService.uploadJson(server);
  }

  @Patch(':id')
  @UseGuards(JwtGuard, Permission.options('languages', ACCESS.update))
  updateKey(
    @Param('id') id: string,
    @CurrentUser() user: UserEntity,
    @Body() updateLanguageDto: UpdateLanguageDto,
  ) {
    updateLanguageDto.author = user.id;
    return this.languagesService.updateKey(+id, updateLanguageDto);
  }

  @Delete(':id')
  @UseGuards(JwtGuard, Permission.options('languages', ACCESS.delete))
  removeKey(@Param('id') id: string) {
    return this.languagesService.removeKey(+id);
  }
}
