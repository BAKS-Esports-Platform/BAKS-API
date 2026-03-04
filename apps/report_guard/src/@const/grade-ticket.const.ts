import { ReportPriority } from '../entities/report_guard.entity';
import { TicketCount } from '../interfaces/integrity-factor.interface';

export const INTEGRITY_CONSTANTS = {
  K_FACTOR: {
    [ReportPriority.low]: -1,
    [ReportPriority.medium]: -5,
    [ReportPriority.high]: -20,
    [ReportPriority.critical]: -200,
  },
  M_FACTOR: 2,
  S_FACTOR: 10,
  R_FACTOR: {
    PASSIVE: { min: 0, max: 1, points: 1 },
    SELECTIVE: { min: 2, max: 5, points: 40 },
    ACTIVE: { min: 6, max: 10, points: 20 },
    TOXIC: { min: 11, max: 25, points: -60 },
    TROLL: { min: 26, max: 250, points: -300 },
  } as Record<string, TicketCount>,
};
