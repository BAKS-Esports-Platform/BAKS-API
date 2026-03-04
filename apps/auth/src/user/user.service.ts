import {
  DataRequest,
  MicroservicesBootstrap,
  RATING_DEF_CONST,
  UserEntity,
  slug,
} from '@app/common';
import {
  AbstractFindOneOptions,
  AbstractUpdateOptions,
} from '@app/common/database/abstract/interfaces';
import {
  BadRequestException,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { WsSessionService } from '@ws/session';
import * as bcrypt from 'bcryptjs';
import { plainToInstance } from 'class-transformer';
import { I18nContext, I18nService } from 'nestjs-i18n';
import { catchError, lastValueFrom, of, tap } from 'rxjs';
import { EntityManager, FindOptionsWhere } from 'typeorm';
import { QueryDeepPartialEntity } from 'typeorm/query-builder/QueryPartialEntity';
import { v4 as uuidv4 } from 'uuid';
import { CreateUserDto } from './dto/create.dto';
import { TakeUsersDto } from './dto/take-users-data.dto';
import { UpdateUserDto } from './dto/update.dto';
import { UserSetsRepository } from './repositories/profile.repository';
import { UserRatingRepository } from './repositories/user-rating.repository';
import { UserRepository } from './repositories/user.repository';

@Injectable()
export class UserService {
  constructor(
    @Inject(MicroservicesBootstrap.Names.NOTIFICATION_SERVICE)
    private readonly notification: ClientProxy,
    @Inject(MicroservicesBootstrap.Names.SOCIAL_SERVICE)
    private readonly social: ClientProxy,
    private readonly userRepository: UserRepository,
    private readonly userSetsRepository: UserSetsRepository,
    private readonly userRatingRepository: UserRatingRepository,
    private readonly i18nService: I18nService,
    private readonly entityManager: EntityManager,
    private readonly sessionService: WsSessionService,
  ) {}

  async create(createUserDto: CreateUserDto): Promise<DataRequest<UserEntity>> {
    const user = await this.userRepository.findOne(
      {
        email: createUserDto.email,
      },
      {
        skipError: true,
      },
    );
    if (user) {
      throw new BadRequestException(
        this.i18nService.t('errors.RESORS_EXIST', {
          args: { resours: 'errors.EMAIL', resours_name: user.email },
          lang: I18nContext.current().lang,
        }),
      );
    }

    delete createUserDto.confirmation_password;
    const user_slug = await slug<UserEntity>(
      uuidv4(),
      this.userRepository.repository,
    );
    const _user = await this.userRepository.create({
      ...createUserDto,
      password: await bcrypt.hash(createUserDto.password, 10),
      confirmed_token: uuidv4(),
      slug: user_slug,
      email_verify: false,
      setting: await this.userSetsRepository.create({ hide_personal: false }),
      steam_id: null,
    });
    await this.userRatingRepository.create(RATING_DEF_CONST.CREATE(_user));
    this.notification.emit('email_verify', {
      email: _user.email,
      verify_token: _user.confirmed_token,
    });
    const obj = Object.assign(new UserEntity(), _user);
    return new DataRequest<UserEntity>({
      status: true,
      message: this.i18nService.t('messages.AUTH_SUCCESS', {
        lang: I18nContext.current().lang,
      }),
      data: obj,
    });
  }

  async validateUser(email: string, password: string): Promise<UserEntity> {
    const user = await this.userRepository.findOne({ email });
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      throw new UnauthorizedException(
        this.i18nService.t('errors.RESORS_EXIST', {
          args: { resours: 'errors.EMAIL', resours_name: user.email },
          lang: I18nContext.current().lang,
        }),
      );
    }
    return user;
  }

  async getUserInfo(email: string) {
    return await this.userRepository.findOne(
      { email },
      {
        skipError: false,
        relations: ['rating', 'setting', 'permission'],
      },
    );
  }

  async getManyUserInfo(takeUsers: TakeUsersDto) {
    return await this.userRepository.findUsersInfo(takeUsers);
  }

  async getUserBySlug(slug: string) {
    return await this.userRepository.findOne(
      { slug: slug },
      {
        skipError: true,
      },
    );
  }

  async verifyEmail(token: string) {
    const user = await this.userRepository.findOne(
      { confirmed_token: token },
      {
        skipError: true,
      },
    );
    if (!user) {
      throw new BadRequestException(
        this.i18nService.t('errors.VERIFIED_PROB', {
          lang: I18nContext.current().lang,
        }),
      );
    }
    user.email_verify = true;
    user.confirmed_token = null;
    await this.userRepository.update({ id: user.id }, user);
    return { status: true };
  }

  async storeSteamId(user: UserEntity, steam_id: string) {
    const checkSteamId = await this.userRepository.findOne(
      { steam_id: steam_id },
      {
        skipError: true,
      },
    );
    if (checkSteamId) {
      throw new BadRequestException(
        this.i18nService.t('errors.PLATFORM_WAS_CONNECTED', {
          args: { game_resource: 'STEAM' },
          lang: I18nContext.current().lang,
        }),
      );
    }
    await this.entityManager.transaction(async (manager) => {
      user.steam_id = steam_id;
      await manager.save(plainToInstance(UserEntity, user));
      const session = await this.sessionService.getSession(user.id);
      if (!session) {
        throw new Error('Session not found.');
      }
      session.steam_id = steam_id;
      await this.sessionService.setSession(session.session_id, session.data);
    });

    return user;
  }

  async getSocialData(user: UserEntity) {
    const socials = this.social.send('get_social_data', user).pipe(
      tap((data: any) => {
        return data;
      }),
      catchError(() => {
        return of(null);
      }),
    );

    return await lastValueFrom(socials);
  }

  async updateUserPass(updateDto: UpdateUserDto, user: UserEntity) {
    if (updateDto.password) {
      const user_acc = await this.userRepository.findOne({ id: user.id });
      const valid = await bcrypt.compare(updateDto.password, user_acc.password);
      if (!valid) {
        throw new BadRequestException(
          this.i18nService.t('errors.BAD_PASSWORD', {
            lang: I18nContext.current().lang,
          }),
        );
      }
      updateDto.password = await bcrypt.hash(updateDto.new_password, 10);
    }
    return await this.userRepository.update({ id: user.id }, { ...updateDto });
  }

  async findUser(
    query: FindOptionsWhere<UserEntity>,
    options?: Partial<AbstractFindOneOptions<UserEntity>>,
  ) {
    return await this.userRepository.findOne(query, options);
  }

  async updateOneUser(
    query: FindOptionsWhere<UserEntity>,
    update: QueryDeepPartialEntity<UserEntity>,
    options?: Partial<AbstractUpdateOptions<UserEntity>>,
  ) {
    return await this.userRepository.update(query, update, options);
  }
}
