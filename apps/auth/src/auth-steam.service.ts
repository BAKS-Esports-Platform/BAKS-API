import { SteamService, UserEntity } from '@app/common';
import { BadRequestException, Injectable, Logger } from '@nestjs/common';
import { SteamRedirectUrl } from './interfaces/steam-url.interface';
import { UserService } from './user/user.service';
import { I18nService, I18nContext } from 'nestjs-i18n';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class AuthSteamService {
  private readonly logger = new Logger(AuthSteamService.name);
  constructor(
    private readonly steamService: SteamService,
    private readonly userService: UserService,
    private readonly i18nService: I18nService,
    private readonly configService: ConfigService,
  ) {}

  async getRedirectUrl(user: UserEntity): Promise<SteamRedirectUrl> {
    try {
      if (user.steam_id) {
        throw new BadRequestException(
          this.i18nService.t('errors.PLATFORM_WAS_CONNECTED', {
            args: { game_resource: 'STEAM' },
            lang: I18nContext.current().lang,
          }),
        );
      }
      const url = await this.steamService.getRedirectUrlWithIdentityToken(user);
      return { redirect_url: url };
    } catch (e) {
      throw new BadRequestException(
        this.i18nService.t('errors.BAD_REQUEST_E', {
          args: { error_message: e.message },
          lang: I18nContext.current().lang,
        }),
      );
    }
  }

  async authenticate(req: Request, identity: string): Promise<string> {
    try {
      const { steam_id, payload } =
        await this.steamService.authenticate<UserEntity>(req, identity);
      await this.userService.storeSteamId(payload, steam_id);
      return `${this.configService.get('STEAM_FE_REDIRECT')}?steam=true`;
    } catch (e) {
      this.logger.error(e.message);
      return `${this.configService.get('STEAM_FE_REDIRECT')}?steam=false`;
    }
  }
}
