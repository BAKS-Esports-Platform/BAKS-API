import { Check, Column, Entity, OneToOne } from 'typeorm';
import { AbstractEntity } from '../database';
import { UserEntity } from './user.entity';

@Entity('rating-elo')
@Check(`"integrity" BETWEEN 0 AND 100`)
@Check(`"elo" > 0`)
export class RatingEntity extends AbstractEntity {
  @OneToOne(() => UserEntity, (user) => user.rating)
  user: UserEntity;

  @Column({ nullable: false, type: 'integer', default: 10000 })
  elo: number;

  @Column({ nullable: true, type: 'integer', default: 100 })
  integrity: number;

  @Column({ nullable: true, type: 'smallint', default: null })
  last_operation: number;

  @Column({ nullable: false, default: 0, type: 'int' })
  streak: number;
}
