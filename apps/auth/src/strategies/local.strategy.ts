import { PassportStrategy } from '@nestjs/passport';
import { Strategy } from 'passport-local';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UserService } from '../user/user.service';
import { I18nContext, I18nService } from 'nestjs-i18n';

@Injectable()
export class LocalStrategy extends PassportStrategy(Strategy, 'local') {
  constructor(
    private readonly userService: UserService,
    private readonly i18nService: I18nService,
  ) {
    super({ usernameField: 'email' });
  }

  async validate(email: string, password: string) {
    try {
      return await this.userService.validateUser(email, password);
    } catch (err) {
      throw new UnauthorizedException(
        this.i18nService.t('errors.UNAUTORIZED', {
          args: { error_message: err.message },
          lang: I18nContext.current().lang,
        }),
      );
    }
  }
}
