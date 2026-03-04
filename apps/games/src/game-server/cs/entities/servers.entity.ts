import { Column, Entity, Index, ManyToOne } from 'typeorm';
import { AbstractEntity } from '@app/common';
import { GameServerRegionEntity } from './region.entity';

@Entity('server')
export class ServerEntity extends AbstractEntity {
  @Column({ type: 'character varying', length: 100, nullable: false })
  name: string;

  @Column({ type: 'boolean', default: false })
  prime?: boolean;

  @Column({ type: 'boolean', default: false })
  connected?: boolean;

  @Index('index_ip_server_idx', { unique: true })
  @Column({ type: 'inet', nullable: false })
  ip: string;

  @Column({ type: 'character varying', length: 5, nullable: true })
  port?: string;

  @Column({ type: 'uuid', nullable: true })
  server_external_id?: string;

  @ManyToOne(() => GameServerRegionEntity, (region) => region.server)
  region: GameServerRegionEntity;
}
