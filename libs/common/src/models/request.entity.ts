import {
  RequestsEnum,
  RequestsStatusEnum,
} from '@app/common/contracts/requests';
import { Column, Entity, JoinColumn, ManyToOne } from 'typeorm';
import { UserEntity } from './user.entity';
import { AbstractEntity } from '../database';
import { Exclude } from 'class-transformer';

@Entity('requests')
export class RequestEntity extends AbstractEntity {
  @ManyToOne(() => UserEntity)
  @JoinColumn({ name: 'fromId' })
  from: UserEntity;

  @Column({ nullable: false })
  @Exclude()
  fromId?: number;

  @ManyToOne(() => UserEntity)
  @JoinColumn({ name: 'toId' })
  to: UserEntity;

  @Column({ nullable: false })
  @Exclude()
  toId?: number;

  @Column({
    type: 'enum',
    enum: RequestsEnum,
    default: RequestsEnum.friend_invite,
  })
  type?: RequestsEnum;

  @Column({
    type: 'enum',
    enum: RequestsStatusEnum,
    default: RequestsStatusEnum.open,
  })
  status?: RequestsStatusEnum;

  @Column({ type: 'timestamp', default: null })
  @Exclude()
  created_at: Date;
}
