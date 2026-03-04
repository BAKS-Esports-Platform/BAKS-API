import { Catch, ArgumentsHost } from '@nestjs/common';
import { WsException, BaseWsExceptionFilter } from '@nestjs/websockets';

@Catch(WsException)
export class WebsocketExceptionsFilter extends BaseWsExceptionFilter {
  catch(exception: any, host: ArgumentsHost) {
    const ctx = host.switchToWs();
    const client = ctx.getClient();

    if (!client.connected) {
      console.log('Client is not connected, skipping emit');
      return;
    }

    const error = exception.getError();
    const error_payload = {
      type: error?.type ?? 'UnknownError',
      message: error?.message ?? 'An error occurred',
    };

    if (error.sessions) {
      client.to(error.sessions).emit('lobby:error', error_payload);
    } else {
      client.emit('lobby:error', error_payload);
    }
  }
}
