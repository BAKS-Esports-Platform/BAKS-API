import { MicroApp } from '@app/common';

export enum ReportReason {
  cheating = 'Cheating',
  harassment = 'Harassment',
  griefing = 'Griefing',
  exploiting = 'Exploiting',
  offensiveLanguage = 'Offensive_Language',
  spamming = 'Spamming',
  inappropriateContent = 'Inappropriate_Content',
  bug_report = 'Bug_Report',
}

export interface ReportTicket {
  note?: string;
  reason: ReportReason;
  user_id?: number;
  app: MicroApp;
  slug?: string;
  lobby_uid?: string;
}
