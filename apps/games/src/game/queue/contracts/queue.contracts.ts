import { SocketSessionData } from '@ws/session/dto/session.data';
import { EWaitType } from '../jobs/wait/wait.type';

export type QueueJobData = {
  identity: string;
};

export type QueueStartGameJobData = {
  sessions: SocketSessionData[];
};

export type QueueJobBeginData = {
  pack: string;
  stage: number;
};

export type QueueWaitJobData = {
  type: EWaitType;
} & QueueJobData;
