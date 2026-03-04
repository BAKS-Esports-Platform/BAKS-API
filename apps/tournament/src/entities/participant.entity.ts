import { AbstractEntity } from '@app/common';
import { Exclude } from 'class-transformer';
import { Column, Entity, Index, ManyToOne } from 'typeorm';
import { TournamentsEntity } from './tournament.entity';

@Entity('tournament-participant')
export class ParticipantEntity extends AbstractEntity {
  @Index('player')
  @Column({ type: 'int', nullable: false })
  player: number;

  @Column({ nullable: true, default: null })
  team: string;

  // @Column({ nullable: false, default: true })
  // main_roster: boolean;

  @Column({ nullable: false })
  confirmed: boolean;

  @Column({ type: 'timestamp', default: null })
  @Exclude()
  created_at: string;

  @Column({ type: 'timestamp', default: null })
  confirmed_at: string;

  @ManyToOne(
    () => TournamentsEntity,
    (tournament: TournamentsEntity) => tournament.participant,
  )
  tournament: TournamentsEntity;
}
