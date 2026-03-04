import { UserEntity } from '@app/common';
import { Entity, Index, JoinColumn, ManyToOne, PrimaryColumn } from 'typeorm';

@Entity('friendlist')
@Index(['following_id', 'follower_id'])
export class FriendlistEntity {
  @PrimaryColumn({ type: 'integer' })
  @ManyToOne(() => UserEntity, (user) => user.following)
  @JoinColumn({ name: 'following_id' })
  following_id: UserEntity | number;

  @PrimaryColumn({ type: 'integer' })
  @ManyToOne(() => UserEntity, (user) => user.followers)
  @JoinColumn({ name: 'follower_id' })
  follower_id: UserEntity | number;
}
