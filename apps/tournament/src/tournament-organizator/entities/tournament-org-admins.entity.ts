import { AbstractEntity } from '@app/common';
import { Column, Entity, Index, ManyToOne } from 'typeorm';
import { TournamentOrganizatorEntity } from './tournament-org.entity';

export enum AdminRole {
  admin = 'admin',
  owner = 'owner',
}

@Entity('tournament-organizator-admins')
export class TournamentOrgAdminEntity extends AbstractEntity {
  @Column({ type: 'int', nullable: false })
  @Index('admin-user')
  user_id: number;

  @Column({ nullable: false, default: false })
  confirmed: boolean;

  @Column({ type: 'enum', nullable: false, enum: AdminRole })
  role: AdminRole;

  @ManyToOne(
    () => TournamentOrganizatorEntity,
    (organizator: TournamentOrganizatorEntity) => organizator.admins,
  )
  organizator: TournamentOrganizatorEntity;
}
