import { JwtGuard } from '@app/common';
import { FileStorageExistGuard } from '@app/common/guards/storage-fille-exist.guard';
import { validateAndRewriteEnum } from '@app/common/utils/enum-validation.utils';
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
import { PromotionCreateDto } from './dto/promotion-create.dto';
import { PromotionPaginationDto } from './dto/promotion-get.dto';
import { KeyStatus } from './entities/promotion.entities';
import { PromotionService } from './promotion.service';
import { PromotionUpdateDto } from './dto/promotion-update.dto';
import { Permission } from '@app/common/guards/permission.guard';
import { ACCESS } from '@app/common/constants/applications-names.const';

@Controller('promotion')
export class PromotionController {
  constructor(private readonly promotionService: PromotionService) {}

  @Get('user')
  getMaterialUserAll(@Query() query: PromotionPaginationDto) {
    const allowedStatus: Record<string, KeyStatus> = {
      prod_server: KeyStatus.prod,
      dev_server: KeyStatus.dev,
    };
    query.filter = query.filter ?? {};
    query.filter.status = validateAndRewriteEnum(
      query.filter.status ?? KeyStatus.prod,
      allowedStatus,
      KeyStatus.prod,
    );
    return this.promotionService.getAllPromotion(query);
  }

  @Post('admin')
  @UseGuards(
    JwtGuard,
    FileStorageExistGuard,
    Permission.options('promotion', ACCESS.post),
  )
  addMaterial(@Body() promotionDto: PromotionCreateDto) {
    return this.promotionService.createPromotionObj(promotionDto);
  }

  @Get('admin')
  @UseGuards(JwtGuard, Permission.options('promotion', ACCESS.getRaw))
  getMaterialAdminAll(@Query() query: PromotionPaginationDto) {
    return this.promotionService.getAllPromotion(query);
  }

  @Get('admin/:id')
  @UseGuards(JwtGuard, Permission.options('promotion', ACCESS.getRaw))
  getOneMaterial(@Param('id') id: string) {
    return this.promotionService.getPromotionOne(+id);
  }

  @Patch('admin/:id')
  @UseGuards(JwtGuard, Permission.options('promotion', ACCESS.update))
  updateMaterial(
    @Param('id') id: string,
    @Body() promotionDto: PromotionUpdateDto,
  ) {
    return this.promotionService.updatePromotion(+id, promotionDto);
  }

  @Delete('admin/:id')
  @UseGuards(JwtGuard, Permission.options('promotion', ACCESS.delete))
  deleteMaterial(@Param('id') id: string) {
    return this.promotionService.deletePromotionObj(+id);
  }
}
