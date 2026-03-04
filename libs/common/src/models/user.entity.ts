import { AbstractEntity } from '@app/common';
import {
  Column,
  Entity,
  Index,
  JoinColumn,
  JoinTable,
  ManyToMany,
  OneToMany,
  OneToOne,
  Unique,
} from 'typeorm';
import { BlacklistEntity } from './blacklist.entity';
import { Exclude } from 'class-transformer';
import { FriendlistEntity } from './friendlist.entity';
import { UserSetsEntity } from './users-sets.entity';
import { RatingEntity } from './rating.entity';
import { HistoryEntity } from './history.entity';
import { PermissionEntity } from './permission.entity';
import { StatisticsAggs } from 'apps/profile/src/statistics/types/statisticsAggs.type';

@Entity('users')
@Unique(['email', 'slug', 'steam_id', 'confirmed_token'])
export class UserEntity extends AbstractEntity {
  @Index()
  @Column({ nullable: false })
  nickname: string;

  @Column({ nullable: true })
  @Index('user-slug')
  slug: string;

  @Column({ nullable: false })
  @Exclude()
  email: string;

  @Column({ nullable: true, default: null })
  avatar?: string;

  @Column({ nullable: true, default: null })
  header?: string;

  @Column({ nullable: true })
  @Exclude()
  phone?: string;

  @Column({ nullable: false })
  @Exclude()
  password: string;

  @Column({ nullable: true })
  @Exclude()
  confirmed_token: string;

  @Column({ nullable: true })
  @Index()
  @Exclude()
  reset_token?: string;

  @Column({ type: 'character', length: 17, nullable: true })
  steam_id: string;

  @Column({ type: 'boolean', default: false })
  @Exclude()
  email_verify: boolean;

  @Column({ type: 'boolean', default: false, nullable: true })
  @Exclude()
  is_banned?: boolean;

  @OneToOne(() => UserSetsEntity, (setting) => setting.user)
  @JoinColumn()
  setting?: UserSetsEntity;

  @OneToOne(() => RatingEntity, (rating) => rating.user)
  @JoinColumn()
  rating?: RatingEntity;

  @OneToMany(() => FriendlistEntity, (list) => list.follower_id)
  followers?: UserEntity[];

  @OneToMany(() => FriendlistEntity, (list) => list.following_id)
  following?: UserEntity[];

  @OneToMany(() => BlacklistEntity, (list) => list.blocking_id)
  blocking?: BlacklistEntity[];

  @OneToMany(() => BlacklistEntity, (list) => list.blocked_id)
  blocked?: UserEntity[];

  @ManyToMany(() => HistoryEntity, (history) => history.users)
  @JoinTable({ name: 'user_history' })
  history?: HistoryEntity[];

  @OneToMany(() => PermissionEntity, (permission) => permission.user)
  permission?: PermissionEntity[];


  statistics?: StatisticsAggs
}
