import { UserEntity } from '@app/common';
import { DataDto } from '@app/common/contracts/pagination';
import { slug } from '@app/common/utils/slugify.utils';
import { BadRequestException, Injectable } from '@nestjs/common';
import { calculateJaccardSimilarity } from 'apps/tournament/@utils/similarity.utils';
import { plainToClass } from 'class-transformer';
import * as moment from 'moment';
import { I18nContext, I18nService } from 'nestjs-i18n';
import { TournamentsRepository } from '../repository/tournament.repository';
import {
  AddInfOrgDto,
  ApFormOrganizatorDto,
} from './dto/create-organizator.dto';
import { OrgAdminPag } from './dto/pagination-organizator.dto';
import { RabitMQupdate, TourOperComp, TourOperOrg } from './dto/rabitmq.dto';
import { UpdateAdminOrgDto, UpdateOrgDto } from './dto/update-organizator.dto';
import { AdminRole } from './entities/tournament-org-admins.entity';
import {
  OrgStatus,
  TournamentOrganizatorEntity,
} from './entities/tournament-org.entity';
import { TournamentOrgAdmRepo } from './repository/tournament-org-adm.repository';
import { TournamentOrganizatorRepoisitory } from './repository/tournament-org.repository';
import { TournOrgAdminService } from './tournament-org-admin.service';

@Injectable()
export class TournamentOrganizatorService {
  constructor(
    public readonly tournamentOrganizatorRepository: TournamentOrganizatorRepoisitory,
    private readonly tourOrgAdmRepo: TournamentOrgAdmRepo,
    private readonly tourRepo: TournamentsRepository,
    private readonly tourAdmServ: TournOrgAdminService,
    private readonly i18nService: I18nService,
  ) {}

  async applicationCreate(
    apFormOrganizatorDto: ApFormOrganizatorDto,
  ): Promise<TournamentOrganizatorEntity> {
    const org_slug = await slug<TournamentOrganizatorEntity>(
      apFormOrganizatorDto.name,
      this.tournamentOrganizatorRepository.repository,
    );
    const blocker = await this.tourOrgAdmRepo.statusAdmins(
      apFormOrganizatorDto.author.id,
      [
        OrgStatus.blocked,
        OrgStatus.created,
        OrgStatus.pending,
        OrgStatus.suspended,
        OrgStatus.under_review,
      ],
    );
    if (blocker) {
      throw new BadRequestException(
        this.i18nService.t('errors.ORG_BLOCKER', {
          lang: I18nContext.current().lang,
          args: {
            reason: `errors.REASON_${blocker.organizator.status}`,
            org: blocker.organizator.name,
          },
        }),
      );
    }
    const exist_org = await this.tournamentOrganizatorRepository.findExistOrgs(
      OrgStatus.created,
    );

    for (const org of exist_org) {
      const result: number = calculateJaccardSimilarity(
        org.name,
        apFormOrganizatorDto.name,
      );
      if (
        (apFormOrganizatorDto.name.length <= 3 && result >= 0.5) ||
        result > 0.65
      ) {
        throw new BadRequestException(
          this.i18nService.t('errors.SIMILARITY', {
            lang: I18nContext.current().lang,
            args: { object: 'errors.ORG_NAME' },
          }),
        );
      }
    }

    const addInfoDto = plainToClass(AddInfOrgDto, apFormOrganizatorDto, {
      excludeExtraneousValues: true,
    });
    addInfoDto.creator_id = apFormOrganizatorDto.author.id;

    const org = await this.tournamentOrganizatorRepository.create({
      created_at: moment().toISOString(),
      status: OrgStatus.created,
      name: apFormOrganizatorDto.name,
      slug: org_slug,
      rank: null,
      admins: null,
      description: null,
      avatar_image: null,
      admin_comment: null,
      edited_at: null,
      header_image: null,
      responsible_administrator: null,
      tournaments: null,
      add_info: addInfoDto,
    });
    await this.tourOrgAdmRepo.create({
      user_id: apFormOrganizatorDto.author.id,
      confirmed: true,
      role: AdminRole.owner,
      organizator: org,
    });

    return await this.tournamentOrganizatorRepository.findOne({ id: org.id });
  }

  async updateOrg(
    slug: string,
    updateOrgDto: UpdateOrgDto | UpdateAdminOrgDto,
  ): Promise<TournamentOrganizatorEntity> {
    return await this.tournamentOrganizatorRepository.update(
      { slug: slug },
      {
        description: updateOrgDto.description,
        add_info: plainToClass(AddInfOrgDto, updateOrgDto.add_info, {
          excludeExtraneousValues: true,
        }),
        edited_at: moment().toISOString(),
      },
    );
  }

  async getAllOrg(
    query: OrgAdminPag,
    exclude?: boolean,
    user?: UserEntity,
  ): Promise<DataDto<TournamentOrganizatorEntity>> {
    return await this.tournamentOrganizatorRepository.findAllInstance(
      query,
      exclude,
      user,
    );
  }

  async getOneOrg(
    slug: string,
    exclude = true,
    skip_error = false,
    user?: UserEntity,
  ) {
    const org = await this.tournamentOrganizatorRepository.findOneJoin(
      { slug },
      exclude,
      skip_error,
      user,
    );

    if (org.admins && org.admins.length > 0) {
      const uniqueAdminIds = Array.from(
        new Set(org.admins.map((admin) => admin.user_id)),
      );

      const adminData = await this.tourAdmServ.getUsersInfo(uniqueAdminIds, [
        'nickname',
        'avatar',
        'slug',
      ]);

      const adminDataMap = new Map(adminData.map((admin) => [admin.id, admin]));

      const updatedAdmins = org.admins.map((admin) => ({
        ...admin,
        user_id: adminDataMap.get(admin.user_id),
      }));

      return {
        ...org,
        admins: updatedAdmins,
      };
    }

    return org;
  }

  async updateImage(image_info: RabitMQupdate) {
    const date = new Date();
    switch (image_info.type) {
      case TourOperOrg.org_avatar:
        return await this.tournamentOrganizatorRepository.update(
          { slug: image_info.slug },
          {
            avatar_image: image_info.file,
            edited_at: moment(date).toISOString(),
          },
        );
      case TourOperOrg.org_header:
        return await this.tournamentOrganizatorRepository.update(
          { slug: image_info.slug },
          {
            header_image: image_info.file,
            edited_at: moment(date).toISOString(),
          },
        );
      case TourOperComp.tour_avatar:
        return await this.tourRepo.update(
          { slug: image_info.slug },
          {
            avatar_image: image_info.file,
          },
        );
      case TourOperComp.tour_header:
        return await this.tourRepo.update(
          { slug: image_info.slug },
          {
            header_image: image_info.file,
          },
        );
      default:
        throw new BadRequestException(
          this.i18nService.t('errors.BAD_REQUEST_DEF', {
            lang: I18nContext.current().lang,
          }),
        );
    }
  }
}
