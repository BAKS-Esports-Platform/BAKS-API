import { AbstractEntity } from '@app/common';
import { Exclude } from 'class-transformer';
import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  OneToMany,
} from 'typeorm';
import { TournamentOrganizatorEntity } from '../tournament-organizator/entities/tournament-org.entity';
import { ParticipantEntity } from './participant.entity';
import { TournamentSettingsEntity } from '../tournament-business/entities/tournament-settings.entity';
import { Max, Min } from 'class-validator';

export enum TournamentStatus {
  created = 'created',
  on_moderate = 'on_moderate',
  confirmed = 'confirmed',
  on_payment = 'on_payment',
  on_going = 'on_going',
  finished = 'finished',
  canceled = 'canceled',
  freeze = 'freeze',
}

@Entity('tournaments')
export class TournamentsEntity extends AbstractEntity {
  @Column({ nullable: false })
  name: string;

  @Column({ nullable: false, unique: true })
  @Index('slug_tour')
  slug: string;

  @Column({ nullable: false })
  @Min(2)
  @Max(2048)
  teams_limit: number;

  @Column({
    type: 'enum',
    nullable: false,
    default: TournamentStatus.created,
    enum: TournamentStatus,
  })
  status: TournamentStatus;

  @Column({ nullable: true })
  @Exclude()
  administrator: string;

  @Column({
    type: 'varchar',
    length: 64,
    array: true,
    nullable: true,
    default: null,
  })
  prize_pool: string[];

  @Column({ type: 'varchar', length: 150, nullable: true, default: null })
  description: string;

  @Column({ nullable: true, default: null })
  avatar_image: string;

  @Column({ nullable: true, default: null })
  header_image: string;

  @Column({ nullable: false, default: false })
  private: boolean;

  @Column({
    nullable: true,
    default: null,
    type: 'decimal',
    precision: 17,
    scale: 6,
  })
  fee: string;

  @Column({ type: 'text', nullable: true, default: null })
  text: string;

  @Column({ type: 'timestamp' })
  @Exclude()
  created_at: string;

  @Column({ type: 'timestamp', nullable: false })
  start_at: string;

  @Column({ type: 'timestamp', nullable: false })
  end_registration: string;

  @ManyToOne(
    () => TournamentOrganizatorEntity,
    (organizator: TournamentOrganizatorEntity) => organizator.tournaments,
    {
      onDelete: 'CASCADE',
    },
  )
  @JoinColumn()
  organizator: TournamentOrganizatorEntity;

  @OneToMany(
    () => ParticipantEntity,
    (participant: ParticipantEntity) => participant.tournament,
    {
      onDelete: 'CASCADE',
    },
  )
  @JoinColumn()
  participant: ParticipantEntity[];

  @ManyToOne(() => TournamentSettingsEntity)
  @JoinColumn()
  settings: TournamentSettingsEntity;
}
