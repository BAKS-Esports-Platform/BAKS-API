import { Column, Entity, Index, OneToMany } from 'typeorm';
import { AbstractEntity } from '@app/common';
import { GameServerEntity } from './game_server.entity';

@Entity('server_game_mode')
export class GameServerModeEntity extends AbstractEntity {
  @Index('unique_name_idx', { unique: true })
  @Column({ type: 'character varying', length: 20, nullable: false })
  name: string;

  @Column({ type: 'character varying', length: 50, nullable: true })
  label: string;

  @OneToMany(() => GameServerEntity, (server) => server.mode)
  game_server?: GameServerEntity[];

  @Column({ type: 'jsonb', nullable: true })
  settings?: GameServerSettings[];
}

export interface GameServerSettings {
  key: string;
  value: any;
}
