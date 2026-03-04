export interface WsSystemInterface {
  initOnlineKey(): Promise<void>;
  incrOnline(): Promise<void>;
  incrByOnline(count: number): Promise<void>;
  decrOnline(): Promise<void>;
  getOnline(): Promise<string | number>;
}

export type RedisCommand = [string, ...any[]];
