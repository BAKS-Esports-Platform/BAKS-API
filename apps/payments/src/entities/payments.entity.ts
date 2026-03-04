import { AbstractEntity } from '@app/common';
import { Column, Entity } from 'typeorm';
import { PlanType } from '../scenarios/payment_link/dto/payment_link.dto';

@Entity('payments')
export class PaymentsEntity extends AbstractEntity {
  @Column({ nullable: true })
  pid: string;

  @Column({ nullable: false })
  uid: string;

  @Column({ nullable: false })
  amount: string;

  @Column({ nullable: true })
  status: number;

  @Column({ nullable: true })
  error_status: string;

  @Column({ nullable: true })
  nickname: string;

  @Column({ nullable: true })
  email: string;

  @Column({ nullable: true })
  message: string;

  @Column({ type: 'enum', enum: PlanType, nullable: false })
  type: PlanType;

  @Column({ type: 'timestamp', default: null })
  created_at: Date;
}
