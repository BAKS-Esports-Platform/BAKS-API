export interface AdditionalEmailSettings {
  subject?: string;
  attachments?: AttachmentImage[];
}

export interface AttachmentImage {
  filename: string;
  path: string;
  cid: string;
}
