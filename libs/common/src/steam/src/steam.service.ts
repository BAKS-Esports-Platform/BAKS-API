import { Inject, Injectable } from '@nestjs/common';
import { STEAM_CONFIG_OPTIONS } from './constants';
import * as openid from 'openid';
import { JwtService } from '@nestjs/jwt';
import { SteamConfigOptions } from './interfaces/steam-config-options.interface';
import { SteamAuthInterface } from './interfaces/steam-auth.interface';

@Injectable()
export class SteamService {
  constructor(
    @Inject(STEAM_CONFIG_OPTIONS) private readonly config: SteamConfigOptions,
    private readonly jwt: JwtService,
  ) {}

  async getRedirectUrlWithIdentityToken(user_identity: any): Promise<string> {
    let payload = user_identity;
    if (typeof user_identity === 'object') {
      payload = JSON.parse(JSON.stringify(user_identity));
    }
    const token = await this.jwt.signAsync(payload, {
      secret: this.config.apiKey,
      expiresIn: 900,
    });
    const relyingParty = new openid.RelyingParty(
      `${this.config.returnUrl}?identity=${token}`,
      this.config.realm,
      true,
      true,
      [],
    );
    return new Promise((resolve, reject) => {
      relyingParty.authenticate(
        'https://steamcommunity.com/openid',
        false,
        (error: string, authUrl: string) => {
          if (error || !authUrl) {
            return reject(new Error('Authentication failed. ' + error));
          }
          resolve(authUrl);
        },
      );
    });
  }

  async authenticate<TPayload>(
    req,
    identity: string,
  ): Promise<SteamAuthInterface<TPayload>> {
    const relyingParty = new openid.RelyingParty(
      `${this.config.returnUrl}?identity=${identity}`,
      this.config.realm,
      true,
      true,
      [],
    );
    try {
      const _payload = await this.jwt.verifyAsync(identity, {
        secret: this.config.apiKey,
      });
      return new Promise((resolve, reject) => {
        relyingParty.verifyAssertion(req, async (error, result) => {
          if (error) {
            return reject(new Error(error.message));
          }
          if (!result?.authenticated) {
            return reject(new Error('Failed to authenticate user.'));
          }
          if (
            !/^https?:\/\/steamcommunity\.com\/openid\/id\/\d+$/.test(
              result.claimedIdentifier,
            )
          ) {
            return reject(new Error('Claimed identity is not valid.'));
          }

          try {
            const steam_id = result.claimedIdentifier.replace(
              'https://steamcommunity.com/openid/id/',
              '',
            );

            return resolve({ steam_id: steam_id, payload: _payload });
          } catch (error) {
            reject(new Error(error));
          }
        });
      });
    } catch (e) {
      throw new Error('Identity not valid.');
    }
  }
}
