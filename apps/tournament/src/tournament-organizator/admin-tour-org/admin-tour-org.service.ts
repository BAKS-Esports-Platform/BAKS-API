import { Injectable } from '@nestjs/common';
import * as moment from 'moment';
import { TournamentOrganizatorService } from '../tournament-org.service';
import { UpdateAdminOrgDto } from '../dto/update-organizator.dto';
import { OrgStatus } from '../entities/tournament-org.entity';
import { Cron, CronExpression } from '@nestjs/schedule';
import { OrgAdminPag } from '../dto/pagination-organizator.dto';

@Injectable()
export class AdminTourOrgService extends TournamentOrganizatorService {
  async adminUpdateOrg(slug: string, updateAdminOrgDto: UpdateAdminOrgDto) {
    const creation_date = new Date();

    return await this.tournamentOrganizatorRepository.update(
      { slug: slug },
      {
        ...updateAdminOrgDto,
        edited_at: moment(creation_date).toISOString(),
      },
    );
  }

  async getAllAdminOrg(query: OrgAdminPag) {
    return await this.tournamentOrganizatorRepository.findAll(query, {
      transform: false,
      relations: ['admins', 'tournaments'],
    });
  }

  async getOneAdminOrg(slug: string) {
    return await this.tournamentOrganizatorRepository.findOne(
      { slug: slug },
      {
        relations: ['admins', 'tournaments'],
      },
    );
  }

  @Cron(CronExpression.EVERY_1ST_DAY_OF_MONTH_AT_MIDNIGHT)
  async deleteApplication() {
    const application = await this.tournamentOrganizatorRepository.findAuto(
      OrgStatus.created,
    );
    const cur_date = moment();
    for (const app of application) {
      const check = moment(app.created_at).add(30, 'days');
      if (check.isSameOrBefore(cur_date)) {
        await this.removeOrg(app.slug);
      }
    }
    console.log('CRON remove organizator application');
  }

  async removeOrg(slug: string) {
    return await this.tournamentOrganizatorRepository.remove({ slug: slug });
  }
}
