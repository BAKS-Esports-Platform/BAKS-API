import { Column, Entity, Index } from 'typeorm';
import { AbstractEntity } from '@app/common';

@Entity('server_whitelist')
export class ServerGlobalWhitelistEntity extends AbstractEntity {
  @Index('steam_id_unique_idx', { unique: true })
  @Column({ type: 'character', length: 17, nullable: false })
  steam_id: string;
}
