import {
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
import { NewsService } from './news.service';
import { CurrentUser, JwtGuard, UserEntity } from '@app/common';
import { CreateNewsDto } from './dto/create-news.dto';
import { UpdateNewsDto } from './dto/update-news.dto';
import { LastNewsDto } from './dto/query.dto';
import { I18n, I18nContext } from 'nestjs-i18n';
import { NewsArticlePagination } from './dto/news-pagination.dto';
import { NewsAdminService } from './news-admin.service';
import { Permission } from '@app/common/guards/permission.guard';
import { ACCESS } from '@app/common/constants/applications-names.const';
@Controller('news')
export class NewsController {
  constructor(
    private readonly newsService: NewsService,
    private readonly newsAdminService: NewsAdminService,
  ) {}

  @Post('admin')
  @UseGuards(JwtGuard, Permission.options('news', ACCESS.post))
  async create(
    @Body() createNewsDto: CreateNewsDto,
    @CurrentUser() user: UserEntity,
  ) {
    return this.newsAdminService.create(createNewsDto, user);
  }

  @Get('admin')
  @UseGuards(JwtGuard, Permission.options('news', ACCESS.getRaw))
  async findAllAdmin(@Query() query: NewsArticlePagination) {
    return this.newsAdminService.findAllAdmin(query);
  }

  @Get('user')
  async findAll(@Query() query: NewsArticlePagination) {
    return this.newsService.findAll(query);
  }

  @Get('last/:quantity')
  findLast(
    @Param('quantity') quantity: string,
    @Query() query: LastNewsDto,
    @I18n() i18n: I18nContext,
  ) {
    return this.newsService.findLast(+quantity, query, i18n.lang);
  }

  @Get('user/:slug')
  findOne(@Param('slug') slug: string) {
    return this.newsService.findOneBySlug(slug);
  }

  @Get('admin/:slug')
  @UseGuards(JwtGuard, Permission.options('news', ACCESS.getRaw))
  findOneAdmin(@Param('slug') slug: string) {
    return this.newsAdminService.findOneAdminBySlug(slug);
  }

  @Patch('admin/:id')
  @UseGuards(JwtGuard, Permission.options('news', ACCESS.update))
  @UseGuards(JwtGuard)
  update(@Param('id') id: string, @Body() updateNewsDto: UpdateNewsDto) {
    return this.newsAdminService.update(+id, updateNewsDto);
  }

  @Delete('admin/:id')
  @UseGuards(JwtGuard, Permission.options('news', ACCESS.delete))
  remove(@Param('id') id: string) {
    return this.newsAdminService.remove(+id);
  }
}
