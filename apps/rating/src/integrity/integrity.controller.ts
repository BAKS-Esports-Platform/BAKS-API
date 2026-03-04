import {
  Controller,
  Patch,
  UseGuards,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { UpdateIntegrity } from '../dto/calculate.dto';
import { IntegrityService } from './integrity.service';
import { JwtGuard } from '@app/common';
import { ACCESS } from '@app/common/constants/applications-names.const';
import { Permission } from '@app/common/guards/permission.guard';

@Controller('integrity')
export class IntegrityController {
  constructor(private readonly integrityService: IntegrityService) {}

  //Only_dev mode - delete for production
  @Patch()
  @UseGuards(JwtGuard, Permission.options('rating', ACCESS.update))
  async regenerateIntegrity() {
    return await this.integrityService.regenerate_integrity();
  }

  @UsePipes(new ValidationPipe({ transform: true }))
  @EventPattern('update_integrity')
  async updateIntegrity(
    @Payload()
    payload: UpdateIntegrity[],
  ) {
    await this.integrityService.editIntegrity(payload);
  }
}
