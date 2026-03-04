import { Module } from '@nestjs/common';
import { PrivateGateway } from './private.gateway';
import { ConversationService } from './services/conversation.service';
import { MessageService } from './services/message.service';
import { PrivateService } from './private.service';

@Module({
  imports: [],
  providers: [
    PrivateGateway,
    ConversationService,
    MessageService,
    PrivateService,
  ],
})
export class PrivateGatewayModule {}
