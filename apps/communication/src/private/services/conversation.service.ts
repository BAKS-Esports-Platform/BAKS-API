import { SocketWithSessionData } from '@ws/session';
import { WsSessionConversationService } from '@ws/session/main/session-conversation.service';
import { Injectable } from '@nestjs/common';
import { EndConversationDto } from '../dto/end_conversation.dto';

@Injectable()
export class ConversationService {
  constructor(private readonly conversation: WsSessionConversationService) {}

  public async conversation_send_message(
    client: SocketWithSessionData,
    with_id: string,
  ) {
    const conversation_id = `${with_id}_${client.user_id}`;
    const convers =
      await this.conversation.getConversationData(conversation_id);
    if (!convers || (convers.status === false && convers.unread !== true)) {
      await this.conversation.setConversation(conversation_id, {
        user_id: client.user_id,
        status: false,
        unread: true,
      });
    }
  }

  public async conversation_get_message(
    client: SocketWithSessionData,
    with_id: string,
  ) {
    const conversation_id = `${client.user_id}_${with_id}`;
    this.conversation.setConversation(conversation_id, {
      user_id: with_id,
      status: true,
      unread: false,
    });
    if (client.conversation_id) {
      const _conver = await this.conversation.getConversationData(
        client.conversation_id,
      );
      if (_conver) {
        await this.conversation.setConversation(client.conversation_id, {
          user_id: _conver.user_id,
          status: false,
          unread: false,
        });
      }
    }
    client.conversation_id = conversation_id;
  }

  public async get_all_conversaion(client: SocketWithSessionData) {
    const conversations = await this.conversation.getAllConversation(
      client.user_id,
    );
    client.emit('get_conversations', {
      conversations: conversations,
    });
  }

  public async end_conversation(
    client: SocketWithSessionData,
    data: EndConversationDto,
  ) {
    const convers = await this.conversation.getConversationData(
      data.conversation_id,
    );
    if (convers) {
      const update = {
        status: false,
        user_id: convers.user_id,
        unread: false,
      };
      this.conversation.setConversation(data.conversation_id, update);
      client.conversation_id = null;
      client.emit('end_conversations', {
        conversation: update,
      });
    }
  }

  public async conversation_disconnect(client: SocketWithSessionData) {
    if (client.conversation_id) {
      const convers = await this.conversation.getConversationData(
        client.conversation_id,
      );
      if (convers) {
        this.conversation.setConversation(client.conversation_id, {
          user_id: convers.user_id,
          status: false,
          unread: convers.unread,
        });
      }
    }
  }

  public async removeAllConversations() {
    await this.conversation.removeAllConversations();
  }
}
