import { AbstractEntity } from '@app/common';
import {
  Column,
  Entity,
  JoinColumn,
  JoinTable,
  ManyToMany,
  ManyToOne,
  OneToMany,
  Unique,
} from 'typeorm';
import { Exclude } from 'class-transformer';
import { Max, Min } from 'class-validator';

export enum ParametrStatus {
  unused = 'unused_mode',
  tested = 'on_test_mode',
  developer = 'only_dev_mode',
  production = 'prod_mode',
}

/**
 * The global abstract Entity for setting the most frequently occurring
 * parameters in other Entity from the tournament settings.
 */
@Entity('abstract-tournament-entity')
@Unique(['name'])
export class AbstractTournamentEntity extends AbstractEntity {
  @Column({ nullable: false })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ nullable: true })
  server_value: string;

  @Column({ nullable: true, default: null })
  image: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  @Exclude()
  admin_comment: string;

  @Column({ type: 'timestamp', default: null })
  @Exclude()
  created_at: string;

  @Column({ nullable: true })
  @Exclude()
  author: number;

  @Column({
    type: 'enum',
    nullable: false,
    enum: ParametrStatus,
    default: ParametrStatus.unused,
  })
  status!: ParametrStatus;
}

/**
 * Model with data for setting up the game,
 * CS, DOTA.
 * Set by the administrator.
 */
@Entity('tournament-games')
export class TournamentGames extends AbstractTournamentEntity {
  @OneToMany(() => TournamentSettingsEntity, (setting) => setting.game, {})
  setting: TournamentSettingsEntity[];
}

/**
 * Model with data for setting up the game format.
 * Example: 5x5, 2x2.
 * Set by the administrator.
 */
@Entity('tournament-competitive-duty-format')
export class TournamentCompetitiveDutyFormat extends AbstractTournamentEntity {
  @Column({ type: 'int', nullable: true })
  players_team: number;

  @OneToMany(() => TournamentSettingsEntity, (setting) => setting.duty)
  setting: TournamentSettingsEntity[];
}

/**
 * Model with data for setting up the group game series,
 * Example: bo3, bo5.
 * Set by the administrator.
 */
@Entity('tournament-regular-group-game-format')
export class TournamentRegularGamesGroup extends AbstractTournamentEntity {
  @OneToMany(() => TournamentSettingsEntity, (setting) => setting.group_format)
  setting: TournamentSettingsEntity[];
}

/**
 * Model with data for setting up the playoff game series,
 * Example: bo3, bo5.
 * Set by the administrator.
 */
@Entity('tournament-regular-playoff-game-format')
export class TournamentRegularGamesPlayoff extends AbstractTournamentEntity {
  @OneToMany(
    () => TournamentSettingsEntity,
    (setting) => setting.playoff_format,
  )
  setting: TournamentSettingsEntity[];
}

//ManyToMany
/**
 * Model with data for setting up the tournament server region.
 * Example: RU-EAST, KZ.
 * Set by the administrator.
 */
@Entity('tournament-setting-server-region')
export class TournamentServerRegion extends AbstractTournamentEntity {
  @ManyToMany(() => TournamentSettingsEntity, (setting) => setting.regions)
  setting: TournamentSettingsEntity[];
}

/**
 * Model with data for setting up the bracket format
 * for tournament group stage.
 * Example: single elim, round robin.
 * Set by the administrator.
 */
@Entity('tournament-setting-bracket-format-group')
export class TournamentBracketFormatGroup extends AbstractTournamentEntity {
  @OneToMany(() => TournamentSettingsEntity, (setting) => setting.group_bracket)
  setting: TournamentSettingsEntity[];
}

/**
 * Model with data for setting up the match format
 * for tournament playoff.
 * Example: single elim, round robin.
 * Set by the administrator.
 */
@Entity('tournament-setting-bracket-format-playoff')
export class TournamentBracketFormatPlayOff extends AbstractTournamentEntity {
  @OneToMany(
    () => TournamentSettingsEntity,
    (setting) => setting.playoff_bracket,
  )
  setting: TournamentSettingsEntity[];
}

@Entity('tournament-setting')
export class TournamentSettingsEntity extends AbstractEntity {
  @Column({ nullable: true })
  name: string;

  @Column({ type: 'int', nullable: false })
  @Min(2)
  @Max(2048)
  max_participants: number;

  @Column({
    nullable: false,
    enum: ParametrStatus,
    default: ParametrStatus.unused,
  })
  status!: ParametrStatus;

  @Column({ type: 'timestamp', default: null })
  @Exclude()
  created_at: string;

  @Column({ type: 'varchar', length: 500, nullable: true })
  description: string;

  @Column({ nullable: true })
  @Exclude()
  admin_comment: string;

  @Column({ nullable: true })
  @Exclude()
  author: number;

  @ManyToOne(() => TournamentGames, (game) => game.setting, {
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  })
  game: TournamentGames;

  @ManyToOne(() => TournamentCompetitiveDutyFormat, (duty) => duty.setting, {
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  })
  duty: TournamentCompetitiveDutyFormat;

  @ManyToMany(() => TournamentServerRegion, (regions) => regions.setting, {
    onUpdate: 'CASCADE',
    onDelete: 'CASCADE',
  })
  @JoinTable()
  regions: TournamentServerRegion[];

  @ManyToOne(() => TournamentRegularGamesGroup, {
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  })
  group_format: TournamentRegularGamesGroup;

  @ManyToOne(() => TournamentRegularGamesPlayoff, {
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  })
  playoff_format: TournamentRegularGamesPlayoff;

  @ManyToOne(() => TournamentBracketFormatGroup, {
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  })
  group_bracket: TournamentBracketFormatGroup;

  @ManyToOne(() => TournamentBracketFormatPlayOff, {
    onDelete: 'CASCADE',
    onUpdate: 'CASCADE',
  })
  playoff_bracket: TournamentBracketFormatPlayOff;
}
