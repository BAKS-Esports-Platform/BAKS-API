import { IsString } from 'class-validator';

export class EndConversationDto {
  @IsString()
  conversation_id: string;
}
