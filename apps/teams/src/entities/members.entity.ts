import { AbstractEntity } from '@app/common';

import { Column, Entity, ManyToOne } from 'typeorm';
import { TeamEntity } from './team.entity';
import { Exclude } from 'class-transformer';

export enum TeamRoleEnum {
  player = 'player',
  leader = 'leader',
  coach = 'coach',
  bench = 'bench',
  manager = 'manager',
}

export enum InviteRoleEnum {
  player = TeamRoleEnum.player,
  bench = TeamRoleEnum.bench,
  coach = TeamRoleEnum.coach,
  manager = TeamRoleEnum.manager,
}

@Entity('team-member')
export class TeamPlayerEntity extends AbstractEntity {
  @Column({ nullable: false })
  user_id: number;

  @Column({
    type: 'enum',
    nullable: false,
    enum: TeamRoleEnum,
    default: TeamRoleEnum.player,
  })
  role: TeamRoleEnum;

  @Column({ type: 'boolean', default: false })
  @Exclude()
  confirmed: boolean;

  @ManyToOne(() => TeamEntity, (team: TeamEntity) => team.players, {
    onDelete: 'CASCADE',
  })
  team: TeamEntity;
}
