import {
  DatabaseModule,
  LangModule,
  LoggerModule,
  MicroservicesBootstrap,
  SteamModule,
  registerQueues,
} from '@app/common';
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { ClientsModule } from '@nestjs/microservices';
import * as Joi from 'joi';
import { AuthSteamService } from './auth-steam.service';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { ResetPassService } from './services-additional/reset-password.service';
import { JwtRefreshStrategy } from './strategies/jwt-refresh.strategy';
import { JwtStrategy } from './strategies/jwt.strategy';
import { LocalStrategy } from './strategies/local.strategy';
import { UserModule } from './user/user.module';
import { AuthRpcModule } from './@rpc/rpc.module';

@Module({
  imports: [
    DatabaseModule,
    AuthRpcModule,
    UserModule,
    LoggerModule,
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret: configService.get('JWT_SECRET'),
        signOptions: {
          expiresIn: `${configService.get('JWT_EXPIRATION')}s`,
        },
      }),
    }),
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: Joi.object({
        DB_HOST: Joi.string().required(),
        DB_PORT: Joi.number().required(),
        DB_USERNAME: Joi.string().required(),
        DB_PASSWORD: Joi.string().required(),
        DB_DATABASE: Joi.string().required(),

        JWT_SECRET: Joi.string().required(),
        JWT_EXPIRATION: Joi.number().required(),
        JWT_REFRESH_SECRET: Joi.string().required(),
        JWT_REFRESH_EXPIRATION: Joi.number().required(),

        AUTH_HTTP_PORT: Joi.number().required(),
        RABBITMQ_URI: Joi.string().required(),
        REDIS_URL: Joi.string().required(),

        STEAM_RETURN_URL: Joi.string().required(),
        STEAM_API_KEY: Joi.string().required(),
        STEAM_FE_REDIRECT: Joi.string().required(),
        COOKIE_DOMAIN: Joi.string().required(),
      }),
    }),
    SteamModule.registerAsync({
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        realm: null,
        returnUrl: configService.get('STEAM_RETURN_URL'),
        apiKey: configService.get('STEAM_API_KEY'),
      }),
    }),
    LangModule,
    ClientsModule.registerAsync(
      registerQueues([MicroservicesBootstrap.Names.SOCIAL_SERVICE]),
    ),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    LocalStrategy,
    JwtStrategy,
    AuthSteamService,
    JwtRefreshStrategy,
    ResetPassService,
  ],
})
export class AuthModule {}
