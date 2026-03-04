import { AbstractEntity, ServersRegions } from '@app/common';
import { Exclude } from 'class-transformer';
import { Column, Entity, Index, JoinTable, OneToMany, Unique } from 'typeorm';
import { TeamPlayerEntity } from './members.entity';
@Entity('teams')
export class TeamEntity extends AbstractEntity {
  @Unique(['slug', 'name'])
  @Column({ nullable: false, length: 100 })
  name: string;

  @Column({ nullable: false, unique: true })
  @Index('team-slug')
  slug: string;

  @Column({ nullable: true, default: null })
  avatar: string;

  @Column({ nullable: true, default: null })
  header: string;

  @Column({ type: 'varchar', length: 300, nullable: true, default: null })
  description: string;

  @Column({ type: 'enum', nullable: true, enum: ServersRegions })
  region: ServersRegions;

  // @Column({ type: 'enum', nullable: false, enum: GameEnum })
  // game: GameEnum;

  // @Column({ type: 'enum', nullable: false, enum: DutyEnum })
  // duty: DutyEnum;

  @OneToMany(
    () => TeamPlayerEntity,
    (players: TeamPlayerEntity) => players.team,
  )
  @JoinTable()
  players: TeamPlayerEntity[];

  @Column({ type: 'timestamp' })
  @Exclude()
  edited_at: string;
}
