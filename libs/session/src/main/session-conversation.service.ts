import { Injectable } from '@nestjs/common';
import { RedisClient } from '../redis/redis.client';
import {
  ConversationInterface,
  WsConvesaionInterface,
} from '../contracts/message.interface';
import { RedisConversationStorage } from '../storages/redis-conversation.storage';

@Injectable()
export class WsSessionConversationService {
  private conversation_storage: WsConvesaionInterface;

  constructor(public readonly redis: RedisClient) {
    this.resolver();
  }

  async setConversation(
    conversation_id: string,
    data: ConversationInterface,
  ): Promise<void> {
    await this.conversation_storage.setConversation(conversation_id, data);
  }

  async removeAllConversations(user_id?: string): Promise<void> {
    return await this.conversation_storage.removeAllConversations(user_id);
  }

  async getConversationData(
    conversation_id: string,
  ): Promise<ConversationInterface> {
    return await this.conversation_storage.getConversationData(conversation_id);
  }

  async getAllConversation(user_id: number) {
    return await this.conversation_storage.getAllConversation(user_id);
  }

  private resolver() {
    this.conversation_storage = new RedisConversationStorage(
      this.redis.redisClient,
    );
  }
}
