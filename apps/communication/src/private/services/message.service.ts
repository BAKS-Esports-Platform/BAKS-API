import { SocketWithSessionData } from '@ws/session';
import { PrivateMessage } from '../dto/private_message.dto';
import { Injectable } from '@nestjs/common';
import { WsSessionMessageService } from '@ws/session/main/session-message.service';
import { GetPrivateMessage } from '../dto/get_message.dto';

@Injectable()
export class MessageService {
  constructor(private readonly message: WsSessionMessageService) {}

  async send_message(client: SocketWithSessionData, data: PrivateMessage) {
    client
      .to(client.user_id?.toString())
      .to(data.to)
      .emit('private_message', data);

    this.message.saveMessage(data);
  }

  async get_messages(client: SocketWithSessionData, data: GetPrivateMessage) {
    const messages = await this.message.findMessagesForUser(
      client.user_id.toString(),
    );
    const messages_filter = [];

    messages.forEach((message) => {
      const { from, to } = message;
      if (
        (from == client.user_id.toString() || from == data.with_user) &&
        (to == client.user_id.toString() || to == data.with_user)
      ) {
        messages_filter.push(message);
      }
    });

    client.emit('get_messages', {
      conversation_id: client.conversation_id,
      messages: messages_filter,
    });
  }
}
