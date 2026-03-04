import { INestApplicationContext } from '@nestjs/common';
import { IoAdapter } from '@nestjs/platform-socket.io';
import SocketIO, { Server } from 'socket.io';

export class AuthWSAdapter extends IoAdapter {
  constructor(private app: INestApplicationContext) {
    super(app);
  }

  createIOServer(port: number, options?: SocketIO.ServerOptions): any {
    options.allowRequest = async (request, allowFunction) => {
      return allowFunction(null, true);

      //return allowFunction('Unauthorized', false);
    };

    return super.createIOServer(port, options);
  }
}
