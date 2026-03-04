import {
  SubscribeMessage,
  WebSocketGateway,
  WsException,
} from '@nestjs/websockets';
import {
  SocketIOValidation,
  SocketWithSessionData,
  WsSessionService,
} from '@ws/session';
import { OnGateway } from '@ws/session/gateway/on.gateway';
import { Server } from 'socket.io';
import { PrivateMessage } from './dto/private_message.dto';
import { UseGuards } from '@nestjs/common';
import { CommunicationWsGuard } from 'apps/communication/guards/communication.guard';
import { GetPrivateMessage } from './dto/get_message.dto';
import { ErrorTypeEnum } from '@ws/session/dto/error/error.type';
import { EndConversationDto } from './dto/end_conversation.dto';
import { MessageService } from './services/message.service';
import { ConversationService } from './services/conversation.service';

@WebSocketGateway({
  namespace: 'private',
})
export class PrivateGateway {
  constructor(
    private readonly onGateway: OnGateway,
    private readonly session: WsSessionService,
    private readonly messageService: MessageService,
    private readonly conversationService: ConversationService,
  ) {}

  @UseGuards(CommunicationWsGuard)
  @SubscribeMessage('private_message')
  @SocketIOValidation()
  async privateMessage(client: SocketWithSessionData, data: PrivateMessage) {
    data.from = client.user_id.toString();
    await this.messageService.send_message(client, data);
    await this.conversationService.conversation_send_message(client, data.to);
  }

  @SubscribeMessage('get_messages')
  @SocketIOValidation()
  async getMessages(client: SocketWithSessionData, data: GetPrivateMessage) {
    if (client.user_id.toString() === data.with_user) {
      throw new WsException({
        type: ErrorTypeEnum.self,
        message: "You can't interact with yourself.",
      });
    }
    await this.conversationService.conversation_get_message(
      client,
      data.with_user,
    );
    await this.messageService.get_messages(client, data);
  }

  @SubscribeMessage('get_conversations')
  @SocketIOValidation()
  async getConversations(client: SocketWithSessionData) {
    await this.conversationService.get_all_conversaion(client);
  }

  @SubscribeMessage('end_conversations')
  @SocketIOValidation()
  async endConversations(
    client: SocketWithSessionData,
    data: EndConversationDto,
  ) {
    this.conversationService.end_conversation(client, data);
  }

  @SubscribeMessage('typing_event')
  async typingEvent(client: SocketWithSessionData, data: any) {
    const session = await this.session.getSession(data.partner_id.toString());
    if (session.isOnline) {
      client.to(session.data.id.toString()).emit('typing', {
        status: data.status,
      });
    }
  }

  async afterInit(server: Server) {
    await this.onGateway.afterInit(server);
    await this.conversationService.removeAllConversations();
  }
}
