import { FULL_GAME_LOBBY } from '../constants/lobby.constants';
import {
  LobbyTypeEnum,
  StartTypeEnum,
  TLobby,
} from '../contracts/lobby.interface';

export class LobbyData {
  constructor(private readonly data: TLobby) {
    if (!data) {
      throw new Error('Data not found.');
    }
  }

  get lobby(): TLobby {
    return this.data;
  }

  get lobby_id(): string {
    return this.data.lobby_id;
  }

  get owner(): string {
    return this.data.owner;
  }

  set owner(value: string) {
    this.data.owner = value;
  }

  get members(): string[] {
    return this.data.members;
  }

  get member_length(): number {
    return this.data.members.length;
  }

  get member_sessions(): any[] {
    if (this.data.member_session) {
      return this.data.member_session;
    }
    return null;
  }

  set member_sessions(value: any[]) {
    this.data.member_session = value;
  }

  get game(): LobbyTypeEnum {
    return this.data.type;
  }

  get type(): StartTypeEnum {
    if (this.member_length > 1 && this.member_length < FULL_GAME_LOBBY) {
      return StartTypeEnum.group;
    }
    if (this.member_length === FULL_GAME_LOBBY) {
      return StartTypeEnum.team;
    }
    return StartTypeEnum.solo;
  }

  public getMembersWithoutUser(userId: number): string[] {
    return this.data.members.filter((id) => id !== String(userId));
  }

  public leave(id: number): void {
    const index = this.members.findIndex((i) => i === id.toString());
    if (index !== -1) {
      this.data.members.splice(index, 1);
    }
  }

  public leave_and_change_owner(id: number) {
    this.leave(id);
    this.owner = this.lobby.members[0];
  }

  public add_member(id: string) {
    const index = this.members.findIndex((i) => i === id.toString());
    if (index === -1) {
      this.data.members.push(id);
    }
  }

  public is_member(id: string) {
    return this.members.includes(id);
  }

  public canConnect(): boolean {
    switch (this.game) {
      case LobbyTypeEnum.cs:
        return this.members.length < 5;
      case LobbyTypeEnum.dota:
        return false;
      default:
        return false;
    }
  }
}
