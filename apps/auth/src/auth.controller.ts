import { CurrentUser, UserEntity } from '@app/common';
import {
  Body,
  Controller,
  Get,
  HttpStatus,
  Post,
  Query,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { Response } from 'express';
import { JwtRefreshAuthGuard } from '../guards/jwt-refresh.guard';
import { JwtAuthGuard } from '../guards/jwt.guard';
import { LocalAuthGuard } from '../guards/local.guard';
import { AuthSteamService } from './auth-steam.service';
import { AuthService } from './auth.service';
import { RecoverPassDto, ReqResetPassDto } from './dto/recovery-password.dto';
import { ResetPassService } from './services-additional/reset-password.service';
import { CreateUserDto } from './user/dto/create.dto';
import { UserService } from './user/user.service';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly authSteamService: AuthSteamService,
    private readonly userService: UserService,
    private readonly resetPassService: ResetPassService,
  ) {}

  @UseGuards(LocalAuthGuard)
  @Post('sign-in')
  async sign_in(
    @CurrentUser() user: UserEntity,
    @Res({ passthrough: true }) response: Response,
  ) {
    await this.authService.sign_in(user, response);
    response.status(HttpStatus.OK);
  }

  @UseGuards(JwtAuthGuard)
  @MessagePattern('authenticate')
  async authentication(@Payload() data: any, @CurrentUser() user: UserEntity) {
    if (data.socket_auth) {
      return await this.userService.getSocialData(user);
    }
    return user;
  }

  @UseGuards(JwtRefreshAuthGuard)
  @Post('refresh')
  async refresh(
    @CurrentUser() user: UserEntity,
    @Res({ passthrough: true }) response: Response,
  ) {
    await this.authService.sign_in(user, response);
    response.status(HttpStatus.OK);
  }

  @UseGuards(JwtAuthGuard)
  @Get('steam-connect')
  async steam_connect(@CurrentUser() user: UserEntity) {
    return await this.authSteamService.getRedirectUrl(user);
  }

  @Get('steam-authenticate')
  async steam_verify(
    @Req() req: Request,
    @Query('identity') identity: string,
    @Res() res: Response,
  ) {
    const redirect_url = await this.authSteamService.authenticate(
      req,
      identity,
    );
    res.redirect(redirect_url);
  }

  @Post('register')
  registerUser(@Body() createUserDto: CreateUserDto) {
    return this.userService.create(createUserDto);
  }

  @Get('info')
  @UseGuards(JwtAuthGuard)
  userInfo(@CurrentUser() user: UserEntity) {
    delete user.confirmed_token;
    return user;
  }

  @Get('verify_email')
  verifyEmail(@Query('token') token: string) {
    return this.userService.verifyEmail(token);
  }

  @Post('reset-pass')
  async resetPass(@Body() resetDto: ReqResetPassDto) {
    return await this.resetPassService.requestReset(resetDto);
  }

  @Post('recover-pass')
  async recoverPass(@Body() recoverDto: RecoverPassDto) {
    return await this.resetPassService.recoverPassword(recoverDto);
  }
}
