import { Column, Entity, Generated, Index, ManyToMany } from 'typeorm';
import { AbstractEntity } from '../database';
import { UserEntity } from './user.entity';

export enum EGameServerStatus {
  public = 'public',
  private = 'private',
}

export enum EGameRoles {
  leader = 'leader',
  // private = 'private',
}

export interface TeamStats {
  id: number;
  role?: EGameRoles;
  elo?: number;
  elo_change?: number;
  score: {
    A: number;
    D: number;
    K: number;
  };
}

export type HistoryStats = {
  [teamName: string]: TeamStats[];
};

@Entity('history')
export class HistoryEntity extends AbstractEntity {
  @ManyToMany(() => UserEntity, (user) => user.history)
  users: UserEntity[];

  @Column()
  @Index('idx_history_uuid')
  @Generated('uuid')
  uuid: string;

  @Column({
    type: 'enum',
    enum: EGameServerStatus,
    default: EGameServerStatus.public,
  })
  status: EGameServerStatus;

  @Column('text', { array: true, nullable: true })
  teams_names?: string[];

  @Column('integer', { array: true, nullable: true })
  result?: number[];

  @Column({ type: 'jsonb', nullable: true })
  stats?: HistoryStats;

  @Column({ type: 'jsonb', nullable: true })
  additional?: unknown;

  @Column({ type: 'timestamp', default: new Date() })
  created_at: Date;
}
