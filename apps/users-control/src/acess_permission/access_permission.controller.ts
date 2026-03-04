import { JwtGuard, UserExistGuard } from '@app/common';
import { Permission } from '@app/common/guards/permission.guard';
import { OperationStatus } from '@app/common/interceptors';
import {
  Body,
  Controller,
  Get,
  Post,
  Query,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { AccessPermissionService } from './access_permission.service';
import { CreateAcessPermissionDto } from './dto/create-acess_permission.dto';
import { AccessPermAllDto } from './dto/pagination-access_permission.dto';
@Controller('access-permission')
export class AccessPermissionController {
  constructor(
    private readonly acessPermissionService: AccessPermissionService,
  ) {}

  @Post('users')
  @UseInterceptors(
    OperationStatus.options({
      showData: false,
    }),
  )
  @UseGuards(JwtGuard, UserExistGuard, Permission.options('system', 8))
  upsert(@Body() createAcessPermissionDto: CreateAcessPermissionDto) {
    return this.acessPermissionService.upsert(createAcessPermissionDto);
  }

  @Get('users')
  @UseGuards(JwtGuard, Permission.options('system', 8))
  findAll(@Query() query: AccessPermAllDto) {
    return this.acessPermissionService.findAll(query);
  }
}
