import { TMember } from '@app/common';
import { GamePackDto } from '../pack/pack.dto';

export class CompetitiveStatData {
  constructor(public data: any) {}

  combine_data(pack: GamePackDto): GamePackDto {
    this.combine_by_team(pack.data.first_team.members);
    this.combine_by_team(pack.data.second_team.members);
    return pack;
  }

  private combine_by_team(members: TMember[]) {
    if (members.length > 0) {
      for (const member of members) {
        member.score = this.data[member.steam_id];
      }
    }
  }
}
