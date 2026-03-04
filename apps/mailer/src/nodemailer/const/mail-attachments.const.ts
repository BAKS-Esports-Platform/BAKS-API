import { AttachmentImage } from '../../contracts/send-message-options.interface';

export const defaultAttachments = {
  footerImage: {
    filename: 'baks-logo.png',
    path: 'https://image-dev.baks.gg/images/admins/4b87843f-5d11-485d-a96e-9bad209b7e0c.png',
    cid: 'footerImage',
  },
} as const;

export type AttachmentKey = keyof typeof defaultAttachments;
