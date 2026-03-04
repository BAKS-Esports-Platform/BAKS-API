import { UserEntity } from '@app/common';
import { Entity, Index, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';

@Entity('blacklist')
@Index(['blocking_id', 'blocked_id'])
export class BlacklistEntity {
  @PrimaryColumn({ type: 'integer' })
  @ManyToOne(() => UserEntity, (user) => user.blocking)
  @JoinColumn({ name: 'blocking_id' })
  blocking_id: UserEntity;

  @PrimaryColumn({ type: 'integer' })
  @ManyToOne(() => UserEntity, (user) => user.blocked)
  @JoinColumn({ name: 'blocked_id' })
  blocked_id: UserEntity;
}
