import {
  DEBATE_WAITING_TIME,
  EGamePackStatus,
  EStageTeam,
  History,
  SERVER_WAITING_TIME,
  TTeam,
  type TGamePack,
  EGameServerStatus,
  EGameRoles,
  TMember,
  TeamStats,
  TScore,
  HistoryStats,
} from '@app/common';
import { PACK_SHARD } from '../../@redis/constants/redis.constants';
import * as moment from 'moment';

export class GamePackDto {
  constructor(public data: TGamePack) {}

  get pack_identity(): string {
    return this.data.identity;
  }

  get pack_full_identity(): string {
    return `${PACK_SHARD}${this.data.identity}`;
  }

  get members_count(): number {
    const f = +this.data.first_team.members.length;
    const s = +this.data.second_team.members.length;
    return f + s;
  }

  get accepted_count(): number {
    const f = this.data.first_team.members.filter((m) => m.accept === true);
    const s = this.data.second_team.members.filter((m) => m.accept === true);
    return f.length + s.length;
  }

  get accept_process() {
    return {
      members: this.members_count,
      accepted: this.accepted_count,
    };
  }

  get member_session_ids(): string[] {
    const f = this.data.first_team.members.map((f) => f.session);
    const s = this.data.second_team.members.map((f) => f.session);
    return f.concat(s);
  }

  get winner_ids(): number[] {
    const fts = +this.data.first_team?.score;
    const sts = +this.data.second_team?.score;
    if (isNaN(fts) || isNaN(sts)) {
      return null;
    }
    if (fts < sts) {
      return this.data.second_team.members.map((f) => +f.session);
    }
    return this.data.first_team.members.map((f) => +f.session);
  }

  get losers_ids(): number[] {
    const fts = +this.data.first_team?.score;
    const sts = +this.data.second_team?.score;
    if (isNaN(fts) || isNaN(sts)) {
      return null;
    }
    if (fts > sts) {
      return this.data.second_team.members.map((f) => +f.session);
    }
    return this.data.first_team.members.map((f) => +f.session);
  }

  get map(): string | null {
    const map = this.data.maps.filter((m) => !m.status);
    if (map.length > 1) {
      return null;
    }
    return map[0].map;
  }

  public setAccept(user_id: string): boolean {
    const findex = this.data.first_team.members.findIndex(
      (m) => m.session === user_id,
    );
    if (findex !== -1) {
      this.data.first_team.members[findex].accept = true;
      return true;
    }

    const sindex = this.data.second_team.members.findIndex(
      (m) => m.session === user_id,
    );
    if (sindex !== -1) {
      this.data.second_team.members[sindex].accept = true;
      return true;
    }
  }

  public isAccepted(): boolean {
    const members = this.data.first_team.members.concat(
      this.data.second_team.members,
    );

    const decline_ids = members.filter((m) => m.accept === false);

    if (decline_ids.length === 0) {
      return true;
    }

    return false;
  }

  public setStage() {
    const current = moment();
    this.data.start_debate = current.toDate();
    this.data.stage = {
      team: EStageTeam.first,
      start: current.add(DEBATE_WAITING_TIME, 's').toDate(),
      position: 1,
    };
  }

  public isAccept(id: string): boolean {
    const members = this.data.first_team.members.concat(
      this.data.second_team.members,
    );

    const session = members.find((m) => m.session === id);

    if (session) {
      return session.accept;
    }

    return false;
  }

  public delete_members(session_ids: string[]) {
    this.delete_members_from_first_team(session_ids);
    this.delete_members_from_second_team(session_ids);
  }

  public set_all_decline() {
    if (this.data.first_team.members.length > 0) {
      this.data.first_team.members = this.data.first_team.members.map((t) => {
        return {
          ...t,
          accept: false,
        };
      });
    }
    if (this.data.second_team.members.length > 0) {
      this.data.second_team.members = this.data.second_team.members.map((t) => {
        return {
          ...t,
          accept: false,
        };
      });
    }
  }

  public canCreateGameLobby(session_ids: string[]): boolean {
    return this.members_count === session_ids.length;
  }

  //--> BAN. Перенести
  public canBan(session_id: string): boolean {
    switch (this.data.stage.team) {
      case EStageTeam.first:
        return this.data.first_team.leader === session_id;
      case EStageTeam.second:
        return this.data.second_team.leader === session_id;
      default:
        return false;
    }
  }

  get freeMapCount(): number {
    return this.data.maps.filter((m) => !m.status).length;
  }

  public ban_map(map_name: string): boolean {
    const map = this.data.maps.find((map) => map.map === map_name);
    if (!map) {
      return false;
    }
    map.status = true;
    map.team = this.data.stage.team;
    return true;
  }

  public next_stage(): void {
    this.data.stage.team =
      this.data.stage.team === EStageTeam.first
        ? EStageTeam.second
        : EStageTeam.first;
    this.data.stage.position += 1;
    this.data.stage.start = moment()
      .add(DEBATE_WAITING_TIME, 'seconds')
      .toDate();
  }
  //--> END BAN. Перенести.

  public init_server_stage() {
    this.data.stage.team = EStageTeam.server;
    const current_time = moment();
    this.data.stage.start = current_time.add(SERVER_WAITING_TIME, 's').toDate();
  }

  public history(): History.CompetitiveResult | null {
    if (this.data.status !== EGamePackStatus.finish) return null;

    const parseScore = ({
      A = '0',
      D = '0',
      K = '0',
    }: TScore): TeamStats['score'] => ({
      A: +A,
      D: +D,
      K: +K,
    });
    const toStats = (team: TTeam): TeamStats[] =>
      team.members.map(({ session, score }) => ({
        id: +session,
        score: parseScore(score ?? { A: '0', D: '0', K: '0' }),
        ...(session === team.leader && { role: EGameRoles.leader }),
      }));

    const teams = [this.data.first_team, this.data.second_team];
    const teamNames = teams.map(
      (t, i) => t.name ?? (i === 0 ? 'TEAM A' : 'TEAM B'),
    );
    const mapList: string[] = (this.data.maps ?? [])
      .filter((m) => m.status === false)
      .map((m) => m.map);

    return {
      teamsNames: teamNames,
      result: teams.map((t) => t.score),
      status: EGameServerStatus.public,
      stats: Object.fromEntries(
        teams.map((t, i) => [teamNames[i], toStats(t)]),
      ),
      additional: {
        matchId: this.data.match_id,
        tournamentId: this.data.tournament_id,
        maps: mapList,
      },
    };
  }

  public sessionExist(session: string): boolean {
    const first = this.data.first_team.members.find(
      (m) => m.session == session,
    );
    if (first) {
      return true;
    }
    const second = this.data.second_team.members.find(
      (m) => m.session == session,
    );
    if (second) {
      return true;
    }
    return false;
  }

  private delete_members_from_first_team(session_ids: string[]) {
    for (const session of session_ids) {
      const first_index = this.data.first_team.members.findIndex(
        (s) => s.session === session,
      );
      if (first_index !== -1) {
        this.data.first_team.members.splice(first_index, 1);
      }
      if (this.data.first_team.members.length === 0) {
        this.data.first_team.name = null;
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
      }
      if (this.data.second_team.members.length === 0) {
        this.data.second_team.name = null;
      }
    }
  }
}
