import { Column, Entity, Index, OneToMany } from 'typeorm';
import { AbstractEntity } from '@app/common';
import { GameServerEntity } from './game_server.entity';
import { ServerEntity } from './servers.entity';

@Entity('server_game_region')
export class GameServerRegionEntity extends AbstractEntity {
  @Column({ type: 'character varying', length: 100, nullable: false })
  name: string;

  @Index('region_code_uidx', { unique: true })
  @Column({ type: 'character varying', length: 100, nullable: false })
  code: string;

  @OneToMany(() => GameServerEntity, (gamse_server) => gamse_server.region)
  game_server?: GameServerEntity[];

  @OneToMany(() => ServerEntity, (server) => server.region)
  server?: ServerEntity[];
}
