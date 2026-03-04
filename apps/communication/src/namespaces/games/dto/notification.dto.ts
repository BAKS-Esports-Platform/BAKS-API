import { ESessionStatus } from '@ws/session/dto/session.dto';

export class QueueStatusDto {
  sessionIds: string[];
  status: ESessionStatus;
}

export class AcceptRequestDto {
  sessions: string[];
}

export class UserAcceptedDto {
  sessions: string[];
  members: number;
  accepted: number;
}
