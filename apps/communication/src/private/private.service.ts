import { Injectable } from '@nestjs/common';
import { WsSessionService } from '@ws/session';

@Injectable()
export class PrivateService {
  constructor(private readonly sessionStore: WsSessionService) {}
}
