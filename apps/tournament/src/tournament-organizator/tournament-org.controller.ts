import {
  Body,
  Controller,
  Get,
  Delete,
  Param,
  Patch,
  Put,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { CurrentUser, JwtGuard, UserEntity, UserExistGuard } from '@app/common';
import { TournamentOrganizatorService } from './tournament-org.service';
import { ApFormOrganizatorDto } from './dto/create-organizator.dto';
import { UpdateOrgDto } from './dto/update-organizator.dto';
import { OrgAdminPag } from './dto/pagination-organizator.dto';
import { EventPattern, MessagePattern, Payload } from '@nestjs/microservices';
import { OrgCheckType, TourAdmGuard } from './guards/tournament-admin.guard';
import { RabitGuardDto, RabitMQupdate } from './dto/rabitmq.dto';
import { OrgStatus } from './entities/tournament-org.entity';
import { JoinAdminGuard } from './guards/tournament-admin-join.guard';
import { UpdateAdmDto } from './dto/vlidation-organiztor.dto';
import { FindAdmin } from './dto/find-admin.dto';
import { TournOrgAdminService } from './tournament-org-admin.service';
import {
  CreateOrgAdminDto,
  ManageOrgAdminDto,
  UpdateOrgAdminDto,
} from './dto/manage-admins.dto';
import { AdminRole } from './entities/tournament-org-admins.entity';
import { OrgRole, OrgRoleGuard } from './guards/tournament-permision.guard';

@Controller('tournament-organizator')
export class TournamentOrganizatorController {
  constructor(
    private readonly tournamentOrganizatorService: TournamentOrganizatorService,
    private readonly tournOrgAdminService: TournOrgAdminService,
  ) {}

  @Get('users')
  async getAllUserOrg(@Query() query: OrgAdminPag) {
    query.filter = { status: `${OrgStatus.confirmed}` };
    return await this.tournamentOrganizatorService.getAllOrg(query);
  }

  @Get('users/:slug')
  @UseGuards(JwtGuard)
  async getOneOrg(
    @Param('slug') slug: string,
    @CurrentUser() user: UserEntity,
  ) {
    return await this.tournamentOrganizatorService.getOneOrg(
      slug,
      true,
      false,
      user,
    );
  }

  @Get('personal')
  @UseGuards(JwtGuard)
  async getAllOrg(
    @CurrentUser() user: UserEntity,
    @Query() query: OrgAdminPag,
  ) {
    return await this.tournamentOrganizatorService.getAllOrg(
      query,
      false,
      user,
    );
  }

  @Get('personal/:slug')
  @UseGuards(JwtGuard, TourAdmGuard())
  async getSlugOrg(
    @Param('slug') slug: string,
    @CurrentUser() user: UserEntity,
  ) {
    return await this.tournamentOrganizatorService.getOneOrg(
      slug,
      false,
      false,
      user,
    );
  }

  @Patch('personal/:slug')
  @UseGuards(JwtGuard, TourAdmGuard(OrgCheckType.confirmed))
  async updateOrg(
    @Param('slug') slug: string,
    @Body() updateOrgDto: UpdateOrgDto,
  ) {
    return await this.tournamentOrganizatorService.updateOrg(
      slug,
      updateOrgDto,
    );
  }

  @Post('personal/:slug/staff')
  @UseGuards(
    JwtGuard,
    OrgRoleGuard(OrgRole.owner),
    TourAdmGuard(OrgCheckType.confirmed),
    UserExistGuard,
  )
  async addAdminOrg(
    @Param('slug') slug: string,
    @Body() createOrgAdminDto: CreateOrgAdminDto,
  ) {
    createOrgAdminDto.organizator_slug = slug;
    createOrgAdminDto.role = AdminRole.admin;
    return await this.tournOrgAdminService.create(createOrgAdminDto);
  }

  @Delete('personal/:slug/staff')
  @UseGuards(
    JwtGuard,
    OrgRoleGuard(OrgRole.owner),
    TourAdmGuard(OrgCheckType.confirmed),
  )
  async delAdminOrg(
    @Param('slug') slug: string,
    @CurrentUser() user: UserEntity,
    @Body() delOrgAdminDto: ManageOrgAdminDto,
  ) {
    delOrgAdminDto.author = user;
    return await this.tournOrgAdminService.delete(slug, delOrgAdminDto);
  }

  @Patch('personal/:slug/staff')
  @UseGuards(
    JwtGuard,
    OrgRoleGuard(OrgRole.owner),
    TourAdmGuard(OrgCheckType.confirmed),
  )
  async updateAdminOrg(
    @Param('slug') slug: string,
    @CurrentUser() user: UserEntity,
    @Body() updateOrgAdminDto: UpdateOrgAdminDto,
  ) {
    updateOrgAdminDto.author = user;
    return await this.tournOrgAdminService.update(slug, updateOrgAdminDto);
  }

  @Put('personal/:slug')
  @UseGuards(JwtGuard, JoinAdminGuard)
  async inviteAdm(
    @Param('slug') slug: string,
    @CurrentUser() user: UserEntity,
    @Body() updateAdm: UpdateAdmDto,
  ) {
    const finder: FindAdmin = { user_id: user.id, slug: slug };
    return this.tournOrgAdminService.invitionAdm(finder, updateAdm);
  }

  @Delete('personal/:slug/leave')
  @UseGuards(JwtGuard, TourAdmGuard(OrgCheckType.confirmed))
  async leaveAdm(@Param('slug') slug: string, @CurrentUser() user: UserEntity) {
    const finder: FindAdmin = { user_id: user.id, slug: slug };
    return this.tournOrgAdminService.leaveAdmin(finder);
  }

  @Post('application')
  @UseGuards(JwtGuard)
  async createAp(
    @Body() apFormOrganizatorDto: ApFormOrganizatorDto,
    @CurrentUser() user: UserEntity,
  ) {
    apFormOrganizatorDto.author = user;
    return this.tournamentOrganizatorService.applicationCreate(
      apFormOrganizatorDto,
    );
  }

  @UseGuards(TourAdmGuard(OrgCheckType.confirmed))
  @MessagePattern('check_tournament_admin')
  async checkTournamentAdmin(@Payload() rabitSend: RabitGuardDto) {
    return rabitSend;
  }

  @EventPattern('update_image_org')
  async update_image(@Payload() image_info: RabitMQupdate) {
    return this.tournamentOrganizatorService.updateImage(image_info);
  }
}
