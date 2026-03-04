import { PaginationDto } from '@app/common/contracts/pagination';
import { ReportGuardEntity } from '../entities/report_guard.entity';

export interface QueryOptions {
  properties?: (keyof ReportGuardEntity)[]; // Select specific fields
  paginationOptions?: PaginationDto; // Pagination options
  pagination?: boolean; // Enable/disable pagination
}
