import { BadRequestException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { I18nContext, I18nService } from 'nestjs-i18n';
import { RpcAuthService } from '../@rpc/rpc.service';
import { RecoverPassDto, ReqResetPassDto } from '../dto/recovery-password.dto';
import { UserService } from '../user/user.service';
import {
  createExpiringToken,
  parseTokenExpiry,
} from './@utils/reset-tokem.utils';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class ResetPassService {
  private readonly tokenTtl: number;
  constructor(
    private readonly configService: ConfigService,
    private readonly userService: UserService,
    private readonly rpcAuthService: RpcAuthService,
    private readonly i18nService: I18nService,
  ) {
    this.tokenTtl = this.configService.get<number>('RESET_TOKEN_TTL');
  }

  async requestReset(resDto: ReqResetPassDto) {
    const user = await this.userService.findUser(
      { email: resDto.email },
      {
        transform: false,
        skipError: false,
      },
    );
    if (user.reset_token && parseTokenExpiry(user.reset_token)) {
      throw new BadRequestException(
        this.i18nService.t('errors.MAIL_SENT', {
          args: {
            mail: user.email,
          },
          lang: I18nContext.current().lang,
        }),
      );
    }

    const token = createExpiringToken(this.tokenTtl);
    await this.userService.updateOneUser(
      { id: user.id },
      { reset_token: token },
    );
    this.rpcAuthService.emitEvent('mailer', 'mailer.sentMessage', {
      topic: 'reset_pass',
      context: {
        email: user.email,
        nickname: user.nickname,
        token: token,
        lang: I18nContext.current().lang,
      },
    });

    return {
      status: true,
      message: this.i18nService.t('messages.MAIL_RECEIVE', {
        args: {
          mail: resDto.email,
        },
        lang: I18nContext.current().lang,
      }),
    };
  }

  async recoverPassword(recoverDto: RecoverPassDto) {
    const user = await this.userService.findUser(
      { reset_token: recoverDto.token },
      {
        transform: false,
        skipError: true,
      },
    );
    if (!parseTokenExpiry(recoverDto.token) || !user) {
      throw new BadRequestException(
        this.i18nService.t('errors.RECOVER_ERROR', {
          lang: I18nContext.current().lang,
        }),
      );
    }
    await this.userService.updateOneUser(
      { id: user.id },
      {
        password: await bcrypt.hash(recoverDto.password, 10),
        reset_token: null,
      },
    );

    return {
      status: true,
      message: this.i18nService.t('messages.PASSWORD_UPDATE_SUCCESS', {
        lang: I18nContext.current().lang,
      }),
    };
  }
}
