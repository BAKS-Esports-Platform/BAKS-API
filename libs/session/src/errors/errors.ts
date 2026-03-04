import { SocketWithSessionData } from '../contracts';
import { ErrorTypeEnum } from '../dto/error/error.type';

export class WsUnauthError {
  constructor(client: SocketWithSessionData) {
    client.emit('error', {
      type: ErrorTypeEnum.unauthorized,
      message: 'Invalid Token.',
    });
    client.disconnect(true);
  }
}
