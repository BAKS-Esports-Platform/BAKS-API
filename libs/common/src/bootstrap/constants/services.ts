import { AmqplibQueueOptions } from '@nestjs/microservices/external/rmq-url.interface';

export namespace MicroservicesBootstrap {
  export enum Names {
    AUTH_SERVICE = 'auth',
    SOCKET_SERVICE = 'socket',
    GAME_SERVICE = 'games',
    HISTORY_SERVICE = 'history',
    NOTIFICATION_SERVICE = 'notifications',
    PROFILE_SERVICE = 'profile',
    RATING_SERVICE = 'rating',
    USER_REQUEST_SERVICE = 'requests',
    SOCIAL_SERVICE = 'social',
    STORAGE_SERVICE = 'storage',
    TEAM_SERVICE = 'team',
    TOURNAMENT_SERVICE = 'tournament',
    TOURNAMENT_GAMES_SERVICE = 'tournament_games',
    COMMUNICATION_SERVICE = 'communication',
    MAILER_SERVICE = 'mailer',
  }

  export const MicroservicesQueueOptions: Record<
    MicroservicesBootstrap.Names,
    AmqplibQueueOptions
  > = {
    [MicroservicesBootstrap.Names.TOURNAMENT_SERVICE]: { durable: true },
    [MicroservicesBootstrap.Names.TOURNAMENT_GAMES_SERVICE]: { durable: true },
    [MicroservicesBootstrap.Names.GAME_SERVICE]: { durable: true },
    [MicroservicesBootstrap.Names.RATING_SERVICE]: { durable: true },

    [MicroservicesBootstrap.Names.AUTH_SERVICE]: { durable: false },
    [MicroservicesBootstrap.Names.SOCKET_SERVICE]: { durable: false },
    [MicroservicesBootstrap.Names.HISTORY_SERVICE]: { durable: true },
    [MicroservicesBootstrap.Names.NOTIFICATION_SERVICE]: { durable: false },
    [MicroservicesBootstrap.Names.PROFILE_SERVICE]: { durable: false },
    [MicroservicesBootstrap.Names.USER_REQUEST_SERVICE]: { durable: false },
    [MicroservicesBootstrap.Names.SOCIAL_SERVICE]: { durable: false },
    [MicroservicesBootstrap.Names.STORAGE_SERVICE]: { durable: false },
    [MicroservicesBootstrap.Names.TEAM_SERVICE]: { durable: false },
    [MicroservicesBootstrap.Names.COMMUNICATION_SERVICE]: { durable: false },
    [MicroservicesBootstrap.Names.MAILER_SERVICE]: { durable: false },
  };

  export const CorsDefault = {
    origin: [
      'https://admin.baks.gg',
      'https://dev.baks.gg',
      'http://localhost:3000',
      'http://localhost:9000',
      'http://localhost:9001',
    ],
    credentials: true,
  };
}
