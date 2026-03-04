import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { validate } from 'class-validator';
import { I18nContext, I18nService } from 'nestjs-i18n';
import { JoinType, TourJoiningTeam } from '../dto/join-tournament-team.dto';
import { TourSlots } from '../interfases/tournament.int';
import { ParticipantRepository } from '../repository/participants.repository';
import { TournamentsRepository } from '../repository/tournament.repository';
@Injectable()
export class TourJoinGuard implements CanActivate {
  constructor(
    private readonly partRepo: ParticipantRepository,
    private readonly tourRepo: TournamentsRepository,
    public readonly i18nService: I18nService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();

    this.validateRequestData(request);

    const freeSlot = await this.tourRepo.freeSlots(request.params.slug);
    if (!freeSlot) {
      return false;
    }
    this.ensureFreeSlotsAvailable(freeSlot);

    const team = this.buildTourJoiningTeam(request);
    await this.validateTourJoiningTeam(team);

    const check_players: number[] = [];

    switch (request.body.type) {
      case JoinType.solo:
        check_players.push(request.user.id);
        break;
      case JoinType.team:
        this.validateTeamRequest(request, freeSlot);
        const pl_array: number[] = Array.from(request.body.roster);
        check_players.push(...pl_array);
        break;
      default:
        return false;
    }

    const check_member = await this.partRepo.tourMember(
      check_players,
      request.params.slug,
      request.body.slug,
    );

    if (!check_member) {
      return true;
    }

    throw new ForbiddenException(
      this.i18nService.t('errors.GUARD_TOUR_PARTIC', {
        lang: I18nContext.current().lang,
      }),
    );
  }

  private validateRequestData(request: any): void {
    if (!request?.user || !request?.params.slug || !request?.body.type) {
      throw new ForbiddenException(
        this.i18nService.t('errors.GUARD_FORBIDDEN_LESS_DATA', {
          lang: I18nContext.current().lang,
        }),
      );
    }
  }

  private ensureFreeSlotsAvailable(freeSlot: TourSlots) {
    if (freeSlot.free_slots < 1) {
      throw new ForbiddenException(
        this.i18nService.t('errors.GUARD_TOUR_MAX', {
          lang: I18nContext.current().lang,
        }),
      );
    }
  }

  private buildTourJoiningTeam(request: any): TourJoiningTeam {
    const team = new TourJoiningTeam();
    team.type = request.body.type;
    team.slug = request.body.slug;
    team.roster = request.body.roster;
    return team;
  }

  private async validateTourJoiningTeam(team: TourJoiningTeam): Promise<void> {
    const errors = await validate(team);
    if (errors.length > 0) {
      throw new ForbiddenException(
        this.i18nService.t('errors.GUARD_FORBIDDEN_LESS_DATA', {
          lang: I18nContext.current().lang,
        }),
      );
    }
  }

  private validateTeamRequest(request: any, freeSlot: TourSlots): void {
    const pl_array: number[] = Array.from(request.body.roster);
    if (
      pl_array.length > freeSlot.players_max ||
      freeSlot.free_slots - pl_array.length < 0
    ) {
      throw new ForbiddenException(
        this.i18nService.t('errors.GUARD_TOUR_MAX_TEAM', {
          lang: I18nContext.current().lang,
          args: {
            quant: freeSlot.players_max,
            free_slot: freeSlot.free_slots,
          },
        }),
      );
    }
  }
}
