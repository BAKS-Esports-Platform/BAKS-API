const applicationsArray = [
  'applications',
  'tournament_games',
  'auth',
  'notifications',
  'news',
  'social',
  'storage',
  'languages',
  'profile',
  'promotion',
  'tournament',
  'teams',
  'communication',
  'redis_system_sub',
  'requests',
  'games',
  'history',
  'servers',
  'rating',
  'generator',
  'mailer',
  'report_guard',
  'user-control',
  'system',
] as const;

export const applications = new Set<string>(applicationsArray);

export type DockerApplications = (typeof applicationsArray)[number];

type AccessLevel = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export enum ACCESS {
  none = 0,
  get = 1,
  getRaw = 2,
  post = 3,
  delete = 4,
  update = 5,
  manage = 7,
  super = 8,
}

export type AccessType = AccessLevel | ACCESS;
