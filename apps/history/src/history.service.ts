import { EGameServerStatus, History, HistoryEntity } from '@app/common';
import { PaginationDto } from '@app/common/contracts/pagination';
import { Injectable } from '@nestjs/common';
import { mapMatchToOutcome } from './@utils/mapper-matches';
import { UserHistoryDto } from './dto/history-user.dto';
import { HistoryRepoisitory } from './repository/history.repository';
import { UserRepoisitory } from './repository/user.repository';
import { mapMatchesToEloAvg } from './@utils/mapper-elo-avg';

@Injectable()
export class HistoryService {
  constructor(
    private readonly historyRepository: HistoryRepoisitory,
    private readonly userRepository: UserRepoisitory,
  ) {}

  async save(data: History.CompetitiveResult): Promise<string> {
    const allUserIds = Object.values(data.stats)
      .flat()
      .map((member) => Number(member.id));

    const users = await this.userRepository.find_by_ids(allUserIds);
    if (users.length === 0) {
      return;
    }

    const entity = new HistoryEntity();
    entity.users = users;
    entity.status = data.status;
    entity.teams_names = data.teamsNames;
    entity.result = data.result.map((r) => Number(r));
    entity.stats = data.stats;
    entity.additional = data.additional;

    const history = await this.historyRepository.create(entity);
    return history.uuid;
  }

  async updateRating(dto: History.UpdateRating) {
    const history = await this.findOne(dto.uuid);

    const ratingMap = new Map(
      dto.data.map((r) => [
        r.user.id,
        { elo: r.elo, elo_change: r.last_operation },
      ]),
    );
    const result = {};
    for (const [teamName, players] of Object.entries(history.stats)) {
      result[teamName] = players.map((player) => {
        const ratingEntry = ratingMap.get(player.id) || {
          elo: null,
          elo_change: null,
        };
        return {
          ...player,
          elo: ratingEntry.elo,
          elo_change: ratingEntry.elo_change,
        };
      });
    }
    return await this.historyRepository.update(
      { uuid: dto.uuid },
      { stats: result },
    );
  }

  async findAll(query: PaginationDto) {
    const { data, meta } = await this.historyRepository.findAll(query, {
      transform: true,
      select: [
        'uuid',
        'teams_names',
        'created_at',
        'status',
        'result',
        'stats',
      ],
      where: {
        search: {
          status: EGameServerStatus.public,
        },
        type: 'AND',
      },
    });
    return { data: mapMatchesToEloAvg(data), meta };
  }

  async findUserMatchWithOutcome(query: UserHistoryDto) {
    const response = await this.historyRepository.findAll(query, {
      relations: ['users'],
      transform: true,
      where: {
        search: {
          status: EGameServerStatus.public,
          'users.slug': query.slug,
        },
        type: 'AND',
      },
    });

    return response.data.map(mapMatchToOutcome(query.slug));
  }

  async findOne(slug: string) {
    const match = await this.historyRepository.findOne(
      { uuid: slug },
      {
        transform: true,
        relations: ['users'],
      },
    );

    const userById = new Map(match.users.map((u) => [u.id, u]));

    const enrichedStats = Object.fromEntries(
      Object.entries(match.stats).map(([team, statsArr]) => [
        team,
        statsArr.map((stat) => {
          const user = userById.get(stat.id)!;
          return {
            ...stat,
            nickname: user.nickname,
            slug: user.slug,
            avatar: user.avatar,
            header: user.header,
            steam_id: user.steam_id,
          };
        }),
      ]),
    );

    const { users, stats, ...rest } = match;
    return { ...rest, stats: enrichedStats };
  }
}
