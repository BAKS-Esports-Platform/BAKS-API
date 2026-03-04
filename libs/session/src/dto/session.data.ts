import { instanceToPlain } from 'class-transformer';
import { ESessionStatus, SocketSessionDto } from './session.dto';

export class SocketSessionData {
  public data: SocketSessionDto = null;
  constructor(_data: SocketSessionDto) {
    if (_data?.id) {
      this.data = this.normalizeData(_data);
    }
  }

  private normalizeData(data: SocketSessionDto): SocketSessionDto {
    const session = new SocketSessionDto();
    session.id = +data.id;
    session.session_id = data.session_id ? data.session_id : '';
    session.nickname = data.nickname;
    session.avatar = data.avatar;
    session.connected = data.connected;
    session.lobby = data.lobby ? data.lobby : '';
    session.steam_id = data.steam_id;
    session.friendlist = data.friendlist.map((e) => +e);
    session.blacklist = data.blacklist.map((e) => +e);
    session.blocked = data.blocked.map((e) => +e);
    session.pack = data.pack;
    session.elo = data.elo ? data.elo : '';
    session.status = data.status;
    session.integrity = data.integrity;
    return session;
  }

  public get isOnline(): boolean {
    if (this.data) {
      return this.data.connected;
    }
    return false;
  }

  public get inLobby(): boolean {
    if (this.data) {
      return this.data.lobby.length > 0;
    }
    return false;
  }

  public get session_id(): string {
    return this.data.id.toString();
  }

  public get steam_id(): string {
    if (!this.data.steam_id || this.data.steam_id.length < 17) {
      return null;
    }
    return this.data.steam_id;
  }

  public set steam_id(value: string) {
    this.data.steam_id = value;
  }

  public get lobby_id(): string {
    return this.data?.lobby;
  }

  public set lobby_id(value: string) {
    this.data.lobby = value;
  }

  public inQueue(): boolean {
    return this.data.status === ESessionStatus.inQueue;
  }

  public inGame(): boolean {
    return this.data.status === ESessionStatus.inGame;
  }

  public finish_game() {
    this.data.pack = '';
    this.data.status = ESessionStatus.free;
  }

  public start_game() {
    this.data.status = ESessionStatus.inGame;
  }

  public dataForSession(): SocketSessionDto {
    return instanceToPlain<SocketSessionDto>(this.data) as SocketSessionDto;
  }

  public frindlistRooms(): string[] {
    return this.data.friendlist.map((e) => e.toString());
  }

  public checkBlacklist(id: number) {
    return this.data.blacklist.includes(id);
  }

  public checkFrindlist(id: number) {
    return this.data.friendlist.includes(id);
  }

  public checkCommunication(id: number) {
    return this.data.blocked.includes(id);
  }

  public addToFriendList(id: number): void {
    if (id) {
      this.data.friendlist.push(id);
    }
  }

  public deleteFromFriendList(id: number): void {
    if (this.data.friendlist.length > 0) {
      const index = this.data.friendlist.indexOf(id);
      if (index > -1) {
        this.data.friendlist.splice(index, 1);
      }
    }
  }

  public addToBlackList(id: number): void {
    if (id) {
      this.data.blacklist.push(id);
    }
  }

  public deleteFromBlackList(id: number): void {
    if (this.data.blacklist.length > 0) {
      const index = this.data.blacklist.indexOf(id);
      if (index > -1) {
        this.data.blacklist.splice(index, 1);
      }
    }
  }

  public addToBlocked(id: number): void {
    if (id) {
      this.data.blocked.push(id);
    }
  }

  public deleteFromBlocked(id: number): void {
    if (this.data.blocked.length > 0) {
      const index = this.data.blocked.indexOf(id);
      if (index > -1) {
        this.data.blocked.splice(index, 1);
      }
    }
  }

  public saftyData(): any {
    return {
      id: this.data.id,
      nickname: this.data.nickname,
      lobby: this.data.lobby,
      avatar: this.data.avatar,
      connected: this.data.connected,
      elo: this.data.elo,
    };
  }
}
