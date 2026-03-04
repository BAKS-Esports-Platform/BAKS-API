import { MicroservicesBootstrap, UserEntity } from '@app/common';
import { OneDataDto, PaginationDto } from '@app/common/contracts/pagination';
import { slug } from '@app/common/utils/slugify.utils';
import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import * as moment from 'moment';
import { I18nContext, I18nService } from 'nestjs-i18n';
import { catchError, lastValueFrom, of, tap } from 'rxjs';
import { calculateJaccardSimilarity } from '../../@utils/similarity.utils';
import { CreateTournamentDto, TourPrizes } from '../dto/create-tournament.dto';
import { JoinType, TourJoiningTeam } from '../dto/join-tournament-team.dto';
import {
  TogsTourPag,
  TournamentCabinet,
  TournamentsOrgPagination,
} from '../dto/pagination-tournament.dto';
import {
  TournamentStatus,
  TournamentsEntity,
} from '../entities/tournament.entity';
import { TourTeams } from '../interfases/team.int';
import { QueryFindOne } from '../interfases/tournament.int';
import { ParticipantService } from './participants.service';
import { TournamentsRepository } from '../repository/tournament.repository';
import { ParametrStatus } from '../tournament-business/entities/tournament-settings.entity';
import { TournamentSettingsRepoisitory } from '../tournament-business/repository/tournament-settings.repository';
import { TournamentOrganizatorRepoisitory } from '../tournament-organizator/repository/tournament-org.repository';
import { TournamentGamesService } from './tournamentGames.service';
import { TournamentWithRequest } from '../interfases/tour-with-req.int';

@Injectable()
export class TournamentService {
  constructor(
    @Inject(MicroservicesBootstrap.Names.TEAM_SERVICE)
    private readonly teamClient: ClientProxy,
    public readonly tournamentRepository: TournamentsRepository,
    private readonly tournamentSetting: TournamentSettingsRepoisitory,
    private readonly tournamentOrganizatorRepository: TournamentOrganizatorRepoisitory,
    public readonly i18nService: I18nService,
    private readonly partService: ParticipantService,
    @Inject(MicroservicesBootstrap.Names.TOURNAMENT_GAMES_SERVICE)
    public readonly tournamentGamesClient: ClientProxy,
    public readonly tournamentGamesService: TournamentGamesService,
  ) {}

  async create(
    createTournamentDto: CreateTournamentDto,
  ): Promise<TournamentsEntity> {
    const creation_date = new Date();
    await this.dublicate(
      createTournamentDto.name,
      createTournamentDto.organizator_slug,
    );
    const tournament_slug = await slug<TournamentsEntity>(
      createTournamentDto.name,
      this.tournamentRepository.repository,
    );
    const setting = await this.tournamentSetting.findOne({
      id: createTournamentDto.setting_id,
      status: ParametrStatus.production,
    });
    if (
      setting &&
      setting.max_participants <= createTournamentDto.teams_limit
    ) {
      throw new BadRequestException(
        this.i18nService.t('errors.SIMILARITY', {
          lang: I18nContext.current().lang,
          args: { org: setting.max_participants },
        }),
      );
    }
    return this.tournamentRepository.create({
      ...createTournamentDto,
      slug: tournament_slug,
      prize_pool: await this.putTourArray(createTournamentDto.prize_pool),
      created_at: moment(creation_date).toISOString(),
      status: TournamentStatus.created,
      administrator: null,
      teams_limit: createTournamentDto.teams_limit ?? setting.max_participants,
      avatar_image: null,
      header_image: null,
      participant: null,
      organizator: await this.tournamentOrganizatorRepository.findOne({
        slug: createTournamentDto.organizator_slug,
      }),
      settings: setting,
    });
  }

  async findAll(query: TournamentsOrgPagination, slug?: string) {
    return await this.tournamentRepository.findAllOrg(query, slug);
  }

  async findTeamTour(team: string, query: PaginationDto) {
    return await this.tournamentRepository.findTeamsTourn(team, query);
  }

  async findUserPersTour(query: TournamentsOrgPagination, user: UserEntity) {
    return await this.tournamentRepository.findAllOrg(query, null, false, user);
  }

  async findUserTour(query: TournamentsOrgPagination, u_slug: string) {
    const userData: UserEntity = await this.partService.userRpcRequest(
      'take_user_by_slug',
      {
        user_slug: u_slug,
        rpc: true,
      },
    );
    if (!userData) {
      throw new BadRequestException(
        this.i18nService.t('errors.BAD_REQUEST_DEF', {
          lang: I18nContext.current().lang,
        }),
      );
    }
    return await this.tournamentRepository.findAllOrg(
      query,
      null,
      true,
      userData,
    );
  }

  async findAllTags(query: TogsTourPag) {
    return await this.tournamentRepository.findAllTags(query);
  }

  async findOne(
    slug: string,
    org = false,
    user?: UserEntity,
  ): Promise<TournamentWithRequest | OneDataDto<TournamentWithRequest>> {
    const query: QueryFindOne = { slug: slug };
    // if (!org) {
    //   query.status = TournamentStatus.confirmed;
    // }
    const tour_info = await this.tournamentRepository.findOneJoin(
      query,
      !org,
      user,
    );
    if (!tour_info?.request?.length) {
      return tour_info;
    }
    const teamSlugs = [
      ...new Set(tour_info.request.map((req) => req.team).filter(Boolean)),
    ];
    const teamsData = await this.teamRpcRequest('take_teams_info', {
      teams: teamSlugs,
      fields: ['name', 'slug', 'region', 'avatar', 'header'],
    });
    const validTeamsData = Array.isArray(teamsData) ? teamsData : [];
    const teamsDataMap = new Map(
      validTeamsData.map((team) => [team.slug, team]),
    );
    const updatedRequest = tour_info.request.map((req) => ({
      ...req,
      team: teamsDataMap.get(req.team) || req.team, // Attach team data or fallback to slug
    }));

    return {
      ...tour_info,
      request: updatedRequest,
    };
  }

  async joinTour(slug: string, joinTour: TourJoiningTeam) {
    const joinedTournament =
      await this.tournamentRepository.findOneJoinTour(slug);

    switch (joinTour.type) {
      case JoinType.solo:
        await this.partService.removePart(slug, joinTour.author.id);
        return await this.partService.createSoloParticipant(
          joinTour.author.id,
          joinedTournament,
        );

      case JoinType.team:
        const team_one = await this.teamRpcRequest('take_team_players', {
          params: joinTour,
          user: joinTour.author,
          rpc: true,
        });
        this.validateTeamRegion(joinedTournament, team_one);
        this.validatePlayersConfirmation(joinTour.roster, team_one);
        await this.partService.removePart(slug, joinTour.author.id);
        return await this.partService.createTeamParticipants(
          joinTour,
          joinedTournament,
        );

      default:
        throw new BadRequestException(
          this.i18nService.t('errors.BAD_REQUEST_DEF', {
            lang: I18nContext.current().lang,
          }),
        );
    }
  }

  private async teamRpcRequest(request: string, send_object: object) {
    const rpc_req = this.teamClient.send(request, send_object).pipe(
      tap((data: any) => {
        return data;
      }),
      catchError(() => {
        return of(null);
      }),
    );
    return await lastValueFrom(rpc_req);
  }

  private validateTeamRegion(
    joinedTournament: TournamentsEntity,
    team: TourTeams,
  ) {
    const regionExists = joinedTournament.settings.regions.some(
      (region) => region.name === team.region,
    );
    if (!regionExists) {
      throw new BadRequestException(
        this.i18nService.t('errors.BAD_REQUEST_TEXT', {
          lang: I18nContext.current().lang,
          args: { reason: 'errors.REGION' },
        }),
      );
    }
  }

  private validatePlayersConfirmation(roster: number[], team: TourTeams) {
    const allConfirmed = roster.every((id) =>
      team.players.some((player) => player.user_id === id && player.confirmed),
    );
    if (!allConfirmed) {
      throw new BadRequestException(
        this.i18nService.t('errors.BAD_REQUEST_DEF', {
          lang: I18nContext.current().lang,
        }),
      );
    }
  }

  async deleteTour(params: TournamentCabinet) {
    const tour = await this.tournamentRepository.findOne({
      slug: params.tour_slug,
    });
    if (tour.status != TournamentStatus.created) {
      throw new BadRequestException(
        this.i18nService.t('errors.BLOCKED', {
          lang: I18nContext.current().lang,
          args: { reason: 'errors.PUBLIC_TOUR' },
        }),
      );
    }
    return await this.tournamentRepository.remove({ id: tour.id });
  }

  async putTourArray(prizes: TourPrizes[]) {
    if (!prizes) {
      return null;
    }
    const prizes_obj: string[] = [];
    for (const prize of prizes) {
      prizes_obj.push(JSON.stringify(prize));
    }
    return prizes_obj;
  }

  async dublicate(tour_name: string, org_slug: string) {
    const exist_tour = await this.tournamentRepository.findExistTour(
      TournamentStatus.created,
    );
    for (const tour of exist_tour) {
      const result: number = calculateJaccardSimilarity(tour.name, tour_name);
      if (tour.organizator.slug === org_slug && result < 0.95) {
        continue;
      }
      if ((tour_name.length <= 3 && result >= 0.5) || result > 0.65) {
        throw new BadRequestException(
          this.i18nService.t('errors.SIMILARITY', {
            lang: I18nContext.current().lang,
            args: { object: 'errors.TOUR_NAME' },
          }),
        );
      }
    }
  }
}
