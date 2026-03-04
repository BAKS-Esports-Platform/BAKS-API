import {
  Body,
  Controller,
  Patch,
  UseFilters,
  UseGuards,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { EventPattern, MessagePattern, Payload } from '@nestjs/microservices';
import { CalculateEloParams, RatingUserCreate } from './dto/calculate.dto';
import { RatingService } from './rating.service';
import { JwtGuard, RpcValidationLogFilter } from '@app/common';
import { Permission } from '@app/common/guards/permission.guard';
import { ACCESS } from '@app/common/constants/applications-names.const';
@Controller('rating')
export class RatingController {
  constructor(private readonly ratingService: RatingService) {}

  @Patch()
  @UseGuards(JwtGuard, Permission.options('rating', ACCESS.update))
  async updateElo(@Body() paramsDto: CalculateEloParams) {
    return await this.ratingService.updateElo(paramsDto);
  }

  @UsePipes(new ValidationPipe({ transform: true }))
  @UseFilters(new RpcValidationLogFilter())
  @MessagePattern('create_rating')
  async create_request(
    @Payload()
    payload: RatingUserCreate,
  ) {
    return await this.ratingService.create(payload.user);
  }

  @UsePipes(new ValidationPipe({ transform: true }))
  @UseFilters(new RpcValidationLogFilter())
  @EventPattern('rating:calculation')
  async calculation(
    @Payload()
    payload: CalculateEloParams,
  ) {
    await this.ratingService.addMatchResultToQueue(payload);
  }
}
