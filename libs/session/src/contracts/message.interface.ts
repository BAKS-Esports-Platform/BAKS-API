export interface WsMessageInterface {
  saveMessage(message: SingleMessageInterface): void;
  findMessagesForUser(userID: string): Promise<any>;
}

export interface SingleMessageInterface {
  from: string;
  to: string;
  message: string;
  createAt?: Date;
}

export interface WsConvesaionInterface {
  setConversation(
    conversation_id: string,
    data: ConversationInterface,
  ): Promise<void>;
  removeAllConversations(user_id?: string): Promise<void>;
  getConversationData(conversation_id: string): Promise<ConversationInterface>;
  getAllConversation(
    user_id: string | number,
  ): Promise<ConversationInterface[]>;
}

export interface ConversationInterface {
  user_id: number | string;
  status: boolean;
  unread: boolean;
}
