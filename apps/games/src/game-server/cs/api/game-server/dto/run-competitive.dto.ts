import { MapPullEnum } from '@ws/session/contracts/lobby.interface';
import { IsEnum, IsOptional, IsString } from 'class-validator';
import { IsISO31661Alpha2WithLabel } from '@app/common/decorators/iso31661-alpha2-contains';
import { ConfigTypeEnum } from '@app/common/server/game_server.types';
import { GamePackDto } from '../../../../../game/dto/pack/pack.dto';
import { TTeam } from '@app/common';

export type ServerGameTeam = {
  captainSteamId: string;
} & TTeam;

export type GameServerCommands = {
  first_team: ServerGameTeam;
  second_team: ServerGameTeam;
};

export type RunGameServerOptions = {
  region: string;
  mode?: ConfigTypeEnum;
  generatePassword?: boolean;
};

export class RunGameServerCompetitiveDto {
  @IsString()
  pack: string;

  @IsEnum(MapPullEnum)
  map: MapPullEnum;

  @IsOptional()
  mode?: ConfigTypeEnum;

  @IsISO31661Alpha2WithLabel()
  region: string;

  @IsOptional()
  generatePassword?: boolean;

  @IsOptional()
  commands: GameServerCommands;

  constructor(pack: GamePackDto, options: RunGameServerOptions) {
    const firstTeamCaptain = pack.data.first_team.members.find(
      (member) => member.session === pack.data.first_team.leader,
    );
    const firstTeamCaptainSteamId = firstTeamCaptain.steam_id ?? '';

    const secondTeamCaptain = pack.data.second_team.members.find(
      (member) => member.session === pack.data.second_team.leader,
    );
    const secondTeamCaptainSteamId = secondTeamCaptain.steam_id ?? '';

    this.pack = pack.pack_identity;
    this.map = pack.map;
    this.region = options.region;
    this.mode = options.mode ?? null;
    this.generatePassword = options.generatePassword ?? true;
    this.commands = {
      first_team: {
        ...pack.data.first_team,
        captainSteamId: firstTeamCaptainSteamId,
      },
      second_team: {
        ...pack.data.second_team,
        captainSteamId: secondTeamCaptainSteamId,
      },
    };
  }
}
