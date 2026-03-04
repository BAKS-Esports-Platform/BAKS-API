import { CurrentUser, UserEntity } from '@app/common';
import {
  Body,
  Controller,
  Patch,
  UseGuards,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { JwtAuthGuard } from 'apps/auth/guards/jwt.guard';
import { TakeUsersDto } from './dto/take-users-data.dto';
import { UpdateUserDto } from './dto/update.dto';
import { UserExist } from './guard/user-exist.guard';
import { UserService } from './user.service';

@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Patch('personal')
  @UseGuards(JwtAuthGuard)
  update_user(
    @Body() updateUserDto: UpdateUserDto,
    @CurrentUser() user: UserEntity,
  ) {
    return this.userService.updateUserPass(updateUserDto, user);
  }

  @UseGuards(UserExist)
  @MessagePattern('check_user_exist')
  async user_exist() {
    return true;
  }

  @MessagePattern('take_users_info')
  @UsePipes(new ValidationPipe({ transform: true }))
  async users_data(@Payload() takeUsers: TakeUsersDto) {
    return await this.userService.getManyUserInfo(takeUsers);
  }

  @MessagePattern('take_user_by_slug')
  // @UsePipes(new ValidationPipe({ transform: true }))
  async user_data(@Payload() data: any) {
    return await this.userService.getUserBySlug(data.user_slug);
  }
}
