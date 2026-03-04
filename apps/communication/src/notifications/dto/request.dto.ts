import { RequestEntity } from '@app/common';

export class RequestNotificationDto {
  type: 'add' | 'cancel';

  request: RequestEntity;
}
