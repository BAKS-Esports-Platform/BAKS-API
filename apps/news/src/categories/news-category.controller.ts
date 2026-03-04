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
import { JwtGuard } from '@app/common';
import { CreateCategoryDto } from './dto/create-category.dto';
import { NewsCategoryService } from './news-category.service';
import { UpdateCategoryDto } from './dto/update-category.dto';
import { PaginationDto } from '@app/common/contracts/pagination';

@Controller('news-category')
export class NewsCategoryController {
  reservationsService: any;
  constructor(private readonly newsCategoryService: NewsCategoryService) {}

  @UseGuards(JwtGuard)
  @Post()
  createCategory(@Body() createCategoryDto: CreateCategoryDto) {
    return this.newsCategoryService.createCategory(createCategoryDto);
  }

  @Get()
  findAll(@Query() query: PaginationDto) {
    return this.newsCategoryService.findAll(query);
  }

  @Get(':slug')
  async findOne(@Param('slug') slug: string) {
    return this.newsCategoryService.findOne(slug);
  }

  @Patch(':id')
  async update(
    @Param('id') id: string,
    @Body() updateCategoryDto: UpdateCategoryDto,
  ) {
    return this.newsCategoryService.update(+id, updateCategoryDto);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.newsCategoryService.remove(+id);
  }
}
