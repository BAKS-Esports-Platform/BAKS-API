import { MicroApp } from '@app/common';
import { Operation } from '../dto/add-to-storage.dto';

export enum ResourceEnum {
  user_av = 'user_avatar',
  user_head = 'user_header',
  server = 'server',
  app = 'app-rpc',
  admin = 'administrator',
}

export interface FileAuthor {
  resource: ResourceEnum;
  user_id: number;
  type?: Operation;
  app?: MicroApp;
  slug?: string;
  server_name?: string;
}
