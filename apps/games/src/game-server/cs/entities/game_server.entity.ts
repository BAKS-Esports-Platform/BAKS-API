import { Column, Entity, ManyToOne } from 'typeorm';
import { AbstractEntity } from '@app/common';
import { GameServerRegionEntity } from './region.entity';
import { GameServerModeEntity } from './modes.entity';
import { GameServerPublicIps } from '../server_external/contracts/types';
import { EGameServerStatus } from '../server_external/contracts/enums';

@Entity('game_server')
export class GameServerEntity extends AbstractEntity {
  @Column({ type: 'character varying', length: 20, nullable: false })
  map: string;

  @Column({ type: 'boolean', default: false })
  prime?: boolean;

  @Column({ nullable: true })
  password?: string;

  @Column({ type: 'smallint', nullable: false })
  maxPlayers: number;

  @Column({ type: 'uuid', nullable: false })
  game_server_id?: string;

  @Column({ type: 'jsonb', nullable: true })
  public_ids?: GameServerPublicIps;

  @Column({
    type: 'enum',
    enum: EGameServerStatus,
    default: EGameServerStatus.public,
  })
  status?: EGameServerStatus;

  @ManyToOne(() => GameServerRegionEntity, (region) => region.game_server)
  region: GameServerRegionEntity;

  @ManyToOne(() => GameServerModeEntity, (mode) => mode.game_server)
  mode?: GameServerModeEntity;
}
