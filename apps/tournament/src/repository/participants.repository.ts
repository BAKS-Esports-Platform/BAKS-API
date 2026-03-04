import { AbstractRepository } from '@app/common';
import { DataDto, DataMetaDto } from '@app/common/contracts/pagination';
import { Logger } from '@nestjs/common';
import * as moment from 'moment';
import { PartPaginationDto } from '../dto/pagination-participants.dto';
import { ParticipantEntity } from '../entities/participant.entity';
export class ParticipantRepository extends AbstractRepository<ParticipantEntity>(
  ParticipantEntity,
) {
  protected readonly logger = new Logger(ParticipantEntity.name);

  async tourMember(
    players: number[],
    slug: string,
    team?: string,
  ): Promise<boolean> {
    const check = this.repository
      .createQueryBuilder('part')
      .where('tour.slug = :slug', {
        slug: slug,
      })
      .andWhere('part.confirmed = :status', {
        status: true,
      })
      .andWhere('part.player IN (:...players)', {
        players: players,
      })
      .innerJoin('part.tournament', 'tour');
    if (team) {
      check.orWhere('part.team = :team AND tour.slug = :slug', {
        team: team,
        slug: slug,
      });
    }
    return await check.getExists();
  }

  async memberEnterance(slug: string, player: number, id?: number) {
    const entity = this.repository
      .createQueryBuilder('part')
      .innerJoin('part.tournament', 'tour')
      .where('tour.slug = :slug', {
        slug: slug,
      })
      .andWhere('part.player = :player', {
        player: player,
      });
    if (id) {
      entity.andWhere('part.id != :id', {
        id: id,
      });
    }
    return await entity.getMany();
  }

  async teamTourEnterance(team: string, tournament: number[]) {
    const currentDate = moment().toISOString();
    return await this.repository
      .createQueryBuilder('part')
      .innerJoin('part.tournament', 'tour')
      .where('tour.id IN (:...tournament)', {
        tournament: tournament,
      })
      .andWhere('tour.end_registration > :currentDate', {
        currentDate: currentDate,
      })
      .andWhere('part.team = :team', {
        team: team,
      })
      .getMany();
  }

  async findAllMembers(
    pagination: PartPaginationDto,
    includeData = false,
  ): Promise<DataDto<ParticipantEntity>> {
    const partQuery = this.repository
      .createQueryBuilder('part')
      .innerJoin('part.tournament', 'tour')
      .where('part.confirmed = :status', { status: true })
      .orderBy('part.team', pagination.order)
      .skip(pagination.skip)
      .take(pagination.take);

    if (pagination.slug) {
      partQuery.andWhere('tour.slug = :slug', { slug: pagination.slug });
    }

    if (pagination.search) {
      partQuery.andWhere('part.team ILIKE :search', {
        search: `%${pagination.search}%`,
      });
    }

    const itemCount = await partQuery.getCount();
    const { entities } = await partQuery.getRawAndEntities();

    const newsMetaDto = new DataMetaDto({
      itemCount,
      dataOptionsDto: pagination,
    });

    return new DataDto<ParticipantEntity>(entities, newsMetaDto, !includeData);
  }

  async tourUserRequest(
    id: number,
    user_id: number,
    status: boolean[],
  ): Promise<boolean> {
    return await this.repository
      .createQueryBuilder('part')
      .where('part.id = :id', {
        id: id,
      })
      .andWhere('part.player = :user', {
        user: user_id,
      })
      .andWhere('part.confirmed IN (:...status)', {
        status: status,
      })
      .getExists();
  }
}
