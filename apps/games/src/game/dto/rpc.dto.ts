import { ESessionStatus } from '@ws/session/dto/session.dto';

export class QueueStatusDto {
  sessionIds: string[];
  status: ESessionStatus;
}
