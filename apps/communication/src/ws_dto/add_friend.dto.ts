import { IdentityDto } from './identity.dto';

export class AddFriendDto extends IdentityDto {
  added: {
    status: boolean;
    data: {
      id: number;
      nickname: string;
      lobby: string;
      avatar: string;
      connected: boolean;
      steam_id: string;
      header: any;
    };
    message: string;
  };
}
