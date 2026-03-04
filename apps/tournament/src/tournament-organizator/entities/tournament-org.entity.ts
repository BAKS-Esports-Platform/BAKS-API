import { AbstractEntity } from '@app/common';
import { Column, Entity, Index, OneToMany } from 'typeorm';
import { Exclude } from 'class-transformer';
import { TournamentsEntity } from '../../entities/tournament.entity';
import { TournamentOrgAdminEntity } from './tournament-org-admins.entity';
import { AddInfOrgDto } from '../dto/create-organizator.dto';

export enum OrgStatus {
  created = 'created',
  pending = 'pending',
  confirmed = 'confirmed',
  suspended = 'suspended',
  under_review = 'under_review',
  blocked = 'blocked',
}
@Entity('tournament-organizator')
export class TournamentOrganizatorEntity extends AbstractEntity {
  @Column({ nullable: false, length: 50 })
  name: string;

  @Column({ nullable: false, unique: true })
  @Index('slug')
  slug: string;

  @Column({ type: 'enum', nullable: false, enum: OrgStatus })
  @Exclude()
  status: OrgStatus;

  @Column({ nullable: true, default: null })
  rank: number;

  @Column({ type: 'jsonb', nullable: true })
  @Exclude()
  add_info: AddInfOrgDto;

  @Column({ type: 'text', nullable: true })
  description: string;

  @Column({ nullable: true, default: null })
  avatar_image: string;

  @Column({ nullable: true, default: null })
  header_image: string;

  @Column({ type: 'timestamp', default: null })
  @Exclude()
  created_at: string;

  @Column({ type: 'timestamp', default: null })
  @Exclude()
  edited_at: string;

  @Column({ nullable: true })
  @Exclude()
  responsible_administrator: string;

  @Column({ nullable: true })
  @Exclude()
  admin_comment: string;

  @OneToMany(
    () => TournamentOrgAdminEntity,
    (admins: TournamentOrgAdminEntity) => admins.organizator,
    {
      onDelete: 'CASCADE',
    },
  )
  admins: TournamentOrgAdminEntity[];

  @OneToMany(
    () => TournamentsEntity,
    (tournaments: TournamentsEntity) => tournaments.organizator,
    {
      onDelete: 'CASCADE',
    },
  )
  tournaments: TournamentsEntity[];
}
