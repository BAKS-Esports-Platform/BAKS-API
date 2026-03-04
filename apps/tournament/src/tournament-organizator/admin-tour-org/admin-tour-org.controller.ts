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
import { OrgAdminPag } from '../dto/pagination-organizator.dto';
import { AdminTourOrgService } from './admin-tour-org.service';
import { UpdateAdminOrgDto } from '../dto/update-organizator.dto';

@Controller('admin-tour-org')
export class AdminTourOrgController {
  constructor(private readonly adminTourOrgService: AdminTourOrgService) {}

  @Get()
  @UseGuards(JwtGuard)
  async getAllOrg(@Query() query: OrgAdminPag) {
    return await this.adminTourOrgService.getAllAdminOrg(query);
  }

  @Get(':slug')
  @UseGuards(JwtGuard)
  getOneOrg(@Param('slug') slug: string) {
    return this.adminTourOrgService.getOneAdminOrg(slug);
  }

  @Patch(':slug')
  @UseGuards(JwtGuard)
  updateOrg(
    @Param('slug') slug: string,
    @Body() updateAdminOrgDto: UpdateAdminOrgDto,
  ) {
    return this.adminTourOrgService.adminUpdateOrg(slug, updateAdminOrgDto);
  }

  @Delete(':slug')
  @UseGuards(JwtGuard)
  DeleteOrg(@Param('slug') slug: string) {
    return this.adminTourOrgService.removeOrg(slug);
  }
}
