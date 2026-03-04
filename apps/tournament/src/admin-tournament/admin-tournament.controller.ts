import { JwtGuard } from '@app/common';
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Query,
  UseGuards,
} from '@nestjs/common';
import { UpdateAdminTournamentDto } from '../dto/update-tournament.dto';
import { adminTourService } from './admin-tournament.service';
import {
  TournamentsAdminPagination,
  TournamentsOrgPagination,
} from '../dto/pagination-tournament.dto';
import { Permission } from '@app/common/guards/permission.guard';
import { ACCESS } from '@app/common/constants/applications-names.const';

@Controller('admin-tournament')
export class AdminTourController {
  constructor(private readonly adminTourService: adminTourService) {}

  @Get()
  @UseGuards(JwtGuard, Permission.options('tournament', ACCESS.get))
  async getAllTours(@Query() query: TournamentsAdminPagination) {
    return await this.adminTourService.getAllTours(query);
  }

  @Get(':slug')
  @UseGuards(JwtGuard, Permission.options('tournament', ACCESS.getRaw))
  getOneTour(@Param('slug') slug: string) {
    return this.adminTourService.getOneTour(slug);
  }

  @Patch(':slug')
  @UseGuards(JwtGuard, Permission.options('tournament', ACCESS.update))
  updateOrg(
    @Param('slug') slug: string,
    @Body() updateAdminTournamentDto: UpdateAdminTournamentDto,
  ) {
    return this.adminTourService.adminUpdateTour(
      slug,
      updateAdminTournamentDto,
    );
  }

  @Delete(':slug')
  @UseGuards(JwtGuard, Permission.options('tournament', ACCESS.delete))
  removeTour(@Param('slug') slug: string) {
    return this.adminTourService.removeTour(slug);
  }
}
