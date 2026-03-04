import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { RequestsService } from './requests.service';
import { CurrentUser, JwtGuard, UserEntity } from '@app/common';
import { RequestPaginationDto } from './dto/pagination-request.dto';

@Controller('requests')
export class RequestsController {
  constructor(private readonly requestsService: RequestsService) {}

  @Get()
  @UseGuards(JwtGuard)
  async getAll(
    @Query() page: RequestPaginationDto,
    @CurrentUser() user: UserEntity,
  ) {
    return await this.requestsService.getRequests(page, user);
  }
}
