import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  PrimaryGeneratedColumn,
  Unique,
} from 'typeorm';
import { MatchStatusEnum } from '../enums/matchStatus.enum';
import { TeamPlayer, TournamentGameTeamType } from '../types';
import { TournamentTypesEnum } from '../enums/tournamentTypes.enum';

@Unique('tour_match_slug', ['tournament_id', 'slug'])
@Entity('tournament_games_entity')
export class TournamentGamesEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index('tour_games__id_idx')
  @Column('integer')
  tournament_id: number;

  @Column('varchar', {
    length: 120,
    nullable: false,
    default: TournamentTypesEnum.SINGLE_ELIMINATION,
  })
  tournament_type: TournamentTypesEnum;

  @Column('enum', { enum: MatchStatusEnum, default: MatchStatusEnum.upcoming })
  status: MatchStatusEnum;

  @Index('tour_games_slug_idx')
  @Column({ nullable: false })
  slug: string;

  @Column('int', { nullable: false })
  round_of: number;

  @Column('varchar', { length: 40, nullable: true })
  map: string;

  @Column('jsonb', { nullable: false })
  first_team: TournamentGameTeamType;

  @Column('jsonb', { nullable: false })
  first_team_players: TeamPlayer[];

  @Column('jsonb', { nullable: true })
  second_team: TournamentGameTeamType;

  @Column('jsonb', { nullable: true })
  second_team_players: TeamPlayer[];

  @Column('uuid', { nullable: true })
  gameServerId: string;

  @CreateDateColumn()
  createdAt: Date;
}
