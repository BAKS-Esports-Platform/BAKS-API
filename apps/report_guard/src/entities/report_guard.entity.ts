import { AbstractEntity } from '@app/common';
import { Column, Entity, Index } from 'typeorm';
import { ReportTicket } from '../interfaces/ticket.interface';

export enum ReportResource {
  malware = 'Malware',
  user = 'User',
  admin = 'Admin',
  organizator = 'Organizator',
  bug_report = 'Bug_Report',
}

export enum ReportPriority {
  low = 'Low',
  medium = 'Medium',
  high = 'High',
  critical = 'Critical',
}

@Entity('report-guard')
export class ReportGuardEntity extends AbstractEntity {
  @Index('report-user-idx')
  @Column({ nullable: false, type: 'int' })
  user_id: number;

  @Column({
    nullable: false,
    default: ReportPriority.low,
    type: 'enum',
    enum: ReportPriority,
  })
  priority: ReportPriority;

  @Column({ nullable: true, default: null, type: 'enum', enum: ReportResource })
  resource: ReportResource;

  @Column({ nullable: false, default: false, type: 'boolean' })
  confirmed: boolean;

  @Column({ type: 'jsonb', nullable: true })
  ticket: ReportTicket;

  @Column({ type: 'timestamp', default: null })
  created_at: Date;
}
