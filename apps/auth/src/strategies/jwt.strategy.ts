import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { UserService } from '../user/user.service';
import { PayloadInterface } from '../interfaces/payload.interface';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    configService: ConfigService,
    private readonly userService: UserService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromExtractors([
        (request: any) => {
          const auth_beared = request?.headers?.authorization?.split(' ')[1];
          return (
            request?.cookies?.Authentication ||
            request?.Authentication ||
            auth_beared
          );
        },
      ]),
      secretOrKey: configService.get('JWT_SECRET'),
    });
  }

  async validate({ userEmail }: PayloadInterface) {
    try {
      return await this.userService.getUserInfo(userEmail);
    } catch (e) {
      throw new UnauthorizedException();
    }
  }
}
