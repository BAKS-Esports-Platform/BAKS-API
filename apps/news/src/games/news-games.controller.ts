import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
  Query,
} from '@nestjs/common';
import { JwtGuard } from '@app/common';
import { NewsGamesService } from './news-games.service';
import { CreateGamesDto } from './dto/create-games.dto';
import { UpdateGamesDto } from './dto/update-games.dto';
import { PaginationDto } from '@app/common/contracts/pagination';

@Controller('news-games')
export class NewsGamesController {
  constructor(private readonly newsGamesService: NewsGamesService) {}

  @UseGuards(JwtGuard)
  @Post()
  async create(@Body() createGamesDto: CreateGamesDto) {
    return this.newsGamesService.create(createGamesDto);
  }

  @Get()
  findAll(@Query() query: PaginationDto) {
    return this.newsGamesService.findAll(query);
  }

  @Get(':slug')
  async findOne(@Param('slug') slug: string) {
    return this.newsGamesService.findOne(slug);
  }

  @Patch(':id')
  @UseGuards(JwtGuard)
  async update(
    @Param('id') id: string,
    @Body() updateGamesDto: UpdateGamesDto,
  ) {
    return this.newsGamesService.update(+id, updateGamesDto);
  }

  @Delete(':id')
  @UseGuards(JwtGuard)
  async remove(@Param('id') id: string) {
    return this.newsGamesService.remove(+id);
  }
}
