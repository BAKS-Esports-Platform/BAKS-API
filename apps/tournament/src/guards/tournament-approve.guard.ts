import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Inject,
  mixin,
} from '@nestjs/common';
import { I18nContext, I18nService } from 'nestjs-i18n';
import { ParticipantRepository } from '../repository/participants.repository';

export enum MemberStatus {
  all = 'all',
  joined = 'joined',
  wait = 'wait',
}

export const TourMemberGuard = (type: MemberStatus = MemberStatus.all) => {
  class TourMemberGuardMixin implements CanActivate {
    @Inject()
    public readonly partRepo: ParticipantRepository;
    @Inject()
    public readonly i18nService: I18nService;
    async canActivate(context: ExecutionContext): Promise<boolean> {
      const request = context.switchToHttp().getRequest();
      let check_member = false;
      if (!request?.user || !request?.body.participant_id) {
        throw new ForbiddenException(
          this.i18nService.t('errors.GUARD_FORBIDDEN_LESS_DATA', {
            lang: I18nContext.current().lang,
          }),
        );
      }

      switch (type) {
        case MemberStatus.all:
          check_member = await this.partRepo.tourUserRequest(
            request.body.participant_id,
            request.user.id,
            [true, false],
          );
          break;
        case MemberStatus.joined:
          check_member = await this.partRepo.tourUserRequest(
            request.body.participant_id,
            request.user.id,
            [true],
          );
          break;
        case MemberStatus.wait:
          console.log(check_member);
          check_member = await this.partRepo.tourUserRequest(
            request.body.participant_id,
            request.user.id,
            [false],
          );
          break;
        default:
          throw new ForbiddenException(
            this.i18nService.t('errors.GUARD_FORBIDDEN_LESS_DATA', {
              lang: I18nContext.current().lang,
            }),
          );
      }
      return check_member;
    }
  }
  const guard = mixin(TourMemberGuardMixin);
  return guard;
};
