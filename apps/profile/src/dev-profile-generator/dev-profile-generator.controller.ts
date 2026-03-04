import { Controller, Get, UseGuards } from '@nestjs/common';
import { GenProfileService } from './dev-profile-generator.service';
import { JwtGuard } from '@app/common';
import { Permission } from '@app/common/guards/permission.guard';
import { ACCESS } from '@app/common/constants/applications-names.const';

@Controller('generator-profile')
export class GenProfileController {
  constructor(private readonly genprofileService: GenProfileService) {}

  //DEV-mode
  @Get('reslug')
  @UseGuards(JwtGuard, Permission.options('system', 8))
  reslug_users() {
    return this.genprofileService.reslug_user();
  }

  //DEV-mode
  @Get('rating-generate')
  @UseGuards(JwtGuard, Permission.options('system', 8))
  rating_generate() {
    return this.genprofileService.rating_generate();
  }

  //DEV-mode
  @Get('setting-generate')
  @UseGuards(JwtGuard, Permission.options('system', 8))
  resets_users() {
    return this.genprofileService.setting_generate();
  }
}
