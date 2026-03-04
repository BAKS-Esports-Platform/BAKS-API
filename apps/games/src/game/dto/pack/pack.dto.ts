import {
  type TGamePack,
  type TAcceptedArray,
  type TMember,
  type TTeam,
  EStageTeam,
  DEBATE_WAITING_TIME,
  SERVER_WAITING_TIME,
  TDtoOptionsClass,
} from '@app/common';
import * as moment from 'moment';
import { EGameTypes } from '@ws/session';
import {
  PACK_SHARD,
  TOURNAMENT_PACK_SHARD,
} from '../../../@redis/constants/redis.constants';
import { MapPullEnum } from '@ws/session/contracts/lobby.interface';

export class GamePackDto {
  private readonly max_team_count: number;

  constructor(
    public data: TGamePack,
    private readonly options: TDtoOptionsClass,
  ) {
    console.log('data');

    console.log(data, { depth: 9 });
    console.log('options');

    console.log(options, { depth: 9 });

    if (options.max_team_count % 2 !== 0) {
      throw new Error('Invalid TGamePack config');
    }
    this.max_team_count = options.max_team_count / 2;
  }

  get map(): MapPullEnum | null {
    const map = this.data.maps.filter((m) => !m.status);
    if (map.length > 1) {
      return null;
    }
    return map[0].map;
  }

  get pack_identity(): string {
    return this.data.identity;
  }

  get pack_full_identity(): string {
    return `${PACK_SHARD}${this.data.identity}`;
  }

  get pack_type(): EGameTypes {
    return this.pack_identity.includes(TOURNAMENT_PACK_SHARD)
      ? EGameTypes.tournament
      : EGameTypes.regular;
  }

  get member_session_ids(): string[] {
    return [
      ...(this.data?.first_team?.members ?? []),
      ...(this.data?.second_team?.members ?? []),
    ].map((member) => member.session);
  }

  get members_count(): number {
    const f = +this.data.first_team.members.length;
    const s = +this.data.second_team.members.length;
    return f + s;
  }

  public isReady(): boolean {
    return +this.members_count === +this.options.max_team_count;
  }

  public isAccepted(): TAcceptedArray {
    const members = this.data.first_team.members.concat(
      this.data.second_team.members,
    );

    const payload: TAcceptedArray = {
      status: false,
      accept_ids: [],
      decline_ids: [],
    };

    const decline_ids = members.filter((m) => m.accept === false);
    const accept_ids = members.filter((m) => m.accept === true);

    if (decline_ids.length === 0) {
      payload.status = true;
    }

    payload.accept_ids = accept_ids.map((s) => s.session);
    payload.decline_ids = decline_ids.map((s) => s.session);

    return payload;
  }

  public set_all_decline(): void {
    const teams = [this.data.first_team, this.data.second_team];
    for (const team of teams) {
      for (const member of team.members) {
        member.accept = false;
      }
    }
  }

  public delete_members(session_ids: string[]) {
    this.delete_members_from_first_team(session_ids);
    this.delete_members_from_second_team(session_ids);
  }

  public add_member(members: TMember[]): boolean {
    if (!this.check_member_exist(members)) {
      return false;
    }
    const count = members.length;
    if (this.can_add_to_first_team(count)) {
      this.data.first_team.members =
        this.data.first_team.members.concat(members);
      this.set_leader(this.data.first_team, members);
      return true;
    }
    if (this.can_add_to_second_team(count)) {
      this.data.second_team.members =
        this.data.second_team.members.concat(members);
      this.set_leader(this.data.second_team, members);
      return true;
    }
    return false;
  }

  public sessionExist(session: string): boolean {
    if (!session) {
      return false;
    }

    const allSessions = new Set([
      ...this.data.first_team.members.map((m) => m.session),
      ...this.data.second_team.members.map((m) => m.session),
    ]);

    return allSessions.has(session);
  }

  public areSessionsInSameTeam(sessions: string[]): boolean {
    if (sessions.length === 0) {
      return false;
    }

    const firstTeamSessions = new Set(
      this.data.first_team.members.map((m) => m.session),
    );
    const secondTeamSessions = new Set(
      this.data.second_team.members.map((m) => m.session),
    );

    const inFirstTeam = sessions.every((session) =>
      firstTeamSessions.has(session),
    );
    const inSecondTeam = sessions.every((session) =>
      secondTeamSessions.has(session),
    );

    return inFirstTeam || inSecondTeam;
  }

  private check_member_exist(members: TMember[]): boolean {
    const simple_members = members.map((m) => m.session);
    const simple_first_team = this.data.first_team.members.map(
      (m) => m.session,
    );
    const simple_second_team = this.data.second_team.members.map(
      (m) => m.session,
    );

    const intersection_first = simple_members.filter((x) =>
      simple_first_team.includes(x),
    );
    const intersection_second = simple_members.filter((x) =>
      simple_second_team.includes(x),
    );
    return intersection_first.length === 0 && intersection_second.length === 0;
  }

  private can_add_to_first_team(count: number): boolean {
    const first_team = this.data.first_team.members.length + count;
    return first_team <= this.max_team_count;
  }

  private can_add_to_second_team(count: number): boolean {
    const second_team = this.data.second_team.members.length + count;
    return second_team <= this.max_team_count;
  }

  private delete_members_from_first_team(session_ids: string[]) {
    for (const session of session_ids) {
      const first_index = this.data.first_team.members.findIndex(
        (s) => s.session === session,
      );
      if (first_index !== -1) {
        this.data.first_team.members.splice(first_index, 1);
        this.check_swap_leader(session, this.data.first_team);
      }
      if (this.data.first_team.members.length === 0) {
        this.reset_dynamic_data(this.data.first_team);
      }
    }
  }

  private delete_members_from_second_team(session_ids: string[]) {
    for (const session of session_ids) {
      const first_index = this.data.second_team.members.findIndex(
        (s) => s.session === session,
      );
      if (first_index !== -1) {
        this.data.second_team.members.splice(first_index, 1);
        this.check_swap_leader(session, this.data.second_team);
      }
      if (this.data.second_team.members.length === 0) {
        this.reset_dynamic_data(this.data.second_team);
      }
    }
  }

  private check_swap_leader(session: string, team: TTeam): void {
    if (session === team.leader) {
      team.leader = team.members.length > 1 ? team.members[1].session : '';
    }
  }

  private reset_dynamic_data(team: TTeam) {
    team.name = null;
    team.leader = '';
  }

  private set_leader(team: TTeam, members: TMember[]) {
    if (team.leader.length === 0) {
      team.leader = members[0].session;
    }
  }

  get map_free_length(): number {
    return this.data.maps.filter((m) => !m.status).length;
  }

  public checkBan(): boolean {
    const copy = [...this.data.maps];
    const maps = copy.toSorted((x: any, y: any) => {
      return y.status - x.status;
    });
    for (let i = 1; i <= maps.length; i++) {
      if (this.data.stage.position === i) {
        if (i % 2 === 0 && this.data.stage.team === EStageTeam.second) {
          return !!maps[i - 1].status;
        }
        if (i % 2 !== 0 && this.data.stage.team === EStageTeam.first) {
          return !!maps[i - 1].status;
        }
      }
    }
    return true;
  }

  private setRandomMapBan(): string | null {
    const availableMap = this.data.maps.find((map) => !map.status);

    if (!availableMap) {
      return null;
    }

    availableMap.team = this.data.stage.team;
    availableMap.status = true;

    return availableMap.map;
  }

  private nextTeam(): void {
    this.data.stage.position += 1;
    this.data.stage.team =
      this.data.stage.team === EStageTeam.second
        ? EStageTeam.first
        : EStageTeam.second;
    this.data.stage.start = moment()
      .add(DEBATE_WAITING_TIME, 'seconds')
      .toDate();
  }

  public processBanRandomMap(): string | null {
    const map = this.setRandomMapBan();
    this.nextTeam();
    return map;
  }

  public initServerStage() {
    this.data.stage.team = EStageTeam.server;
    const current_time = moment();
    this.data.stage.start = current_time.add(SERVER_WAITING_TIME, 's').toDate();
  }
}
