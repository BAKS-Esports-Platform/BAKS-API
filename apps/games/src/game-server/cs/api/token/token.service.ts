import { Injectable } from '@nestjs/common';
import { ServerExternalTokenService } from '../../server_external/services/server-external-token.service';
import { AddToken, RemoveToken } from './dto/create-token.dto';

@Injectable()
export class GameServerTokenService {
  constructor(private readonly tokenService: ServerExternalTokenService) {}

  async add_token(data: AddToken) {
    return await this.tokenService.tokens_add(data);
  }

  async remove_token(data: RemoveToken) {
    return await this.tokenService.token_delete(data);
  }
}
