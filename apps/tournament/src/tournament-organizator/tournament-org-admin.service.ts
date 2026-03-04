import { MicroservicesBootstrap } from '@app/common';
import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { I18nContext, I18nService } from 'nestjs-i18n';
import { FindAdmin } from './dto/find-admin.dto';
import {
  CreateOrgAdminDto,
  ManageOrgAdminDto,
  UpdateOrgAdminDto,
} from './dto/manage-admins.dto';
import { UpdateAdmDto } from './dto/vlidation-organiztor.dto';
import { AdminRole } from './entities/tournament-org-admins.entity';
import { TournamentOrgAdmRepo } from './repository/tournament-org-adm.repository';
import { TournamentOrganizatorRepoisitory } from './repository/tournament-org.repository';
import { catchError, lastValueFrom, of, tap } from 'rxjs';

@Injectable()
export class TournOrgAdminService {
  constructor(
    private readonly tourOrgAdmRepo: TournamentOrgAdmRepo,
    private readonly tourOrgRepo: TournamentOrganizatorRepoisitory,
    private readonly i18nService: I18nService,
    @Inject(MicroservicesBootstrap.Names.AUTH_SERVICE)
    private readonly userClient: ClientProxy,
  ) {}

  async findDublicate(user_id: number, org_slug: string): Promise<boolean> {
    const enterance = await this.tourOrgRepo.findOrgAdmin(
      { slug: org_slug },
      user_id,
    );
    if (enterance && enterance.userExists) {
      throw new BadRequestException(
        this.i18nService.t('errors.DUBLICATE_ADM', {
          lang: I18nContext.current().lang,
        }),
      );
    }
    if (enterance && enterance.adminCount > 20) {
      throw new BadRequestException(
        this.i18nService.t('errors.ADMIN_MAX', {
          lang: I18nContext.current().lang,
        }),
      );
    }
    return true;
  }

  async create(createOrgAdminDto: CreateOrgAdminDto) {
    if (createOrgAdminDto.organizator_slug) {
      createOrgAdminDto.organizator = await this.tourOrgRepo.findOne({
        slug: createOrgAdminDto.organizator_slug,
      });
    }
    await this.findDublicate(
      createOrgAdminDto.user_id,
      createOrgAdminDto.organizator.slug,
    );
    return await this.tourOrgAdmRepo.create({
      ...createOrgAdminDto,
      confirmed: false,
    });
  }

  async invitionAdm(finder: FindAdmin, form: UpdateAdmDto) {
    const member = await this.tourOrgAdmRepo.findOneJoin(finder);
    if (form.confirm === true) {
      return await this.tourOrgAdmRepo.update(
        { id: member.id },
        { confirmed: true },
      );
    } else {
      return await this.tourOrgAdmRepo.remove({ id: member.id });
    }
  }

  async leaveAdmin(finder: FindAdmin) {
    const member = await this.tourOrgAdmRepo.findOneJoin(finder);
    if (member.role === AdminRole.owner) {
      throw new BadRequestException(
        this.i18nService.t('errors.GUARD_FORBIDDEN_DEF', {
          lang: I18nContext.current().lang,
        }),
      );
    }
    return await this.tourOrgAdmRepo.remove({ id: member.id });
  }

  async update(slug: string, updateOrgAdminDto: UpdateOrgAdminDto) {
    if (updateOrgAdminDto.user_id === updateOrgAdminDto.author.id) {
      throw new BadRequestException(
        this.i18nService.t('errors.GUARD_FORBIDDEN_DEF', {
          lang: I18nContext.current().lang,
        }),
      );
    }
    const member = (await this.tourOrgRepo.findOne({ slug: slug })) as object;
    return await this.tourOrgAdmRepo.update(
      {
        organizator: member,
        user_id: updateOrgAdminDto.user_id,
        confirmed: true,
      },
      { role: updateOrgAdminDto.role },
    );
  }

  async delete(slug: string, delOrgAdminDto: ManageOrgAdminDto) {
    for (const user of delOrgAdminDto.user_id) {
      const member = await this.tourOrgAdmRepo.findOneJoin(
        {
          slug: slug,
          user_id: user,
        },
        true,
      );
      if (member && user != delOrgAdminDto.author.id) {
        await this.tourOrgAdmRepo.remove({ id: member.id });
      }
    }
    return { status: true };
  }

  async getUsersInfo(users: number[], fields: string[]) {
    const rpc_req = this.userClient
      .send('take_users_info', {
        user: users,
        fields: fields,
        rpc: true,
      })
      .pipe(
        tap((data: any) => {
          return data;
        }),
        catchError(() => {
          return of(null);
        }),
      );
    return await lastValueFrom(rpc_req);
  }
}
