import { Injectable } from '@nestjs/common';

export interface WsSessions {
  getSession(id: number);
  setSession(id: number, payload: any);
  removeSession(id: number);
  getAllSession(): [] | any;
}

@Injectable()
export class MemorySessionStore implements WsSessions {
  private sessionStore = new Map();

  getSession(id: number) {
    return this.sessionStore.get(id);
  }
  setSession(id: number, payload: any) {
    this.sessionStore.set(id, payload);
  }
  removeSession(id: number) {
    this.sessionStore.delete(id);
  }
  getAllSession(): [] | any {
    return this.sessionStore;
  }
}
