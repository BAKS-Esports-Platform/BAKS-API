import { UserEntity } from '@app/common';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Response } from 'express';
import { PayloadInterface } from './interfaces/payload.interface';
import { TokenInterface } from './interfaces/token.interface';

@Injectable()
export class AuthService {
  constructor(
    private readonly configService: ConfigService,
    private readonly jwt: JwtService,
  ) {}

  async sign_in(user: UserEntity, response: Response) {
    const payload: PayloadInterface = {
      userEmail: user.email,
    };

    const expires = new Date();
    expires.setSeconds(
      expires.getSeconds() + this.configService.get('JWT_EXPIRATION'),
    );

    const expires_refresh = new Date();
    expires_refresh.setSeconds(
      expires_refresh.getSeconds() +
        this.configService.get('JWT_REFRESH_EXPIRATION'),
    );

    const token = this.jwt.sign(payload);
    const refresh = this.jwt.sign(payload, {
      secret: this.configService.get('JWT_REFRESH_SECRET'),
      expiresIn: `${this.configService.get('JWT_REFRESH_EXPIRATION')}s`,
    });

    const token_data: TokenInterface = {
      token: token,
      refresh_token: refresh,
      expires: expires,
      expires_refresh: expires_refresh,
    };

    console.log(
      'IS DEVELOPMENT = ' + this.configService.get('NODE_ENV') ===
        'development',
    );
    console.log(
      'IS DEVELOPMENT 2 = ' + this.configService.get('NODE_ENV') ==
        'development',
    );

    console.dir(token_data, { depth: 9 });

    if (this.configService.get('NODE_ENV') !== 'development') {
      this.sign_in_with_cookie(response, token_data).json({
        user: user,
      });
      return;
    }
    response.json({
      ...token_data,
      user: { ...user },
    });
  }

  private sign_in_with_cookie(
    response: Response,
    token_data: TokenInterface,
  ): Response {
    return response
      .cookie('Authentication', token_data.token, {
        httpOnly: true,
        expires: token_data.expires,
        domain:
          this.configService.get('NODE_ENV') === 'local'
            ? undefined
            : this.configService.get('COOKIE_DOMAIN'),
        secure: this.configService.get('NODE_ENV') !== 'local',
      })
      .cookie('Refresh', token_data.refresh_token, {
        httpOnly: true,
        expires: token_data.expires_refresh,
        domain:
          this.configService.get('NODE_ENV') === 'local'
            ? undefined
            : this.configService.get('COOKIE_DOMAIN'),
        secure: this.configService.get('NODE_ENV') !== 'local',
      });
  }
}
