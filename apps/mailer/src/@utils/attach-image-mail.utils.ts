import { AttachmentImage } from '../contracts/send-message-options.interface';

export const ATTACHMENTS = {
  securityImage: {
    filename: 'vivo-security.png',
    path: 'https://image-dev.baks.gg/images/admins/253c5652-b57b-4209-ab97-e59e80ccf862.png',
    cid: 'vivoSecurity',
  },
  logoMain: {
    filename: 'baks-logo.png',
    path: 'https://image-dev.baks.gg/images/admins/0539e800-3fb3-48ba-ac8f-646b3865945d.png',
    cid: 'logoMain',
  },
} as const;

export type AttachmentKey = keyof typeof ATTACHMENTS;

export function pickAttachments(...keys: AttachmentKey[]): AttachmentImage[] {
  return keys.map((k) => ({
    ...ATTACHMENTS[k],
  }));
}
