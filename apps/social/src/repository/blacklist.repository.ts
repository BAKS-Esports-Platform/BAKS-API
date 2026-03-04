import { AbstractRepository, BlacklistEntity, UserEntity } from '@app/common';
import { BadRequestException, Injectable, Logger } from '@nestjs/common';

@Injectable()
export class BlacklistRepository extends AbstractRepository<BlacklistEntity>(
  BlacklistEntity,
) {
  private readonly logger = new Logger(BlacklistRepository.name);

  /**
   * Если есть пересечения, то пользователи не могут иметь дело друг с другом.
   * false - пересечения есть.
   * true - пересечени нет.
   */
  public async crossBlacklistCheck(
    user: UserEntity,
    checking_user: { id: number },
  ): Promise<boolean> {
    const cross_check = await this.repository
      .createQueryBuilder('list')
      .where('list.blocking_id = :b_id', { b_id: user.id })
      .andWhere('list.blocked_id = :blo_id', { blo_id: checking_user.id })
      .orWhere('list.blocking_id = :bl_id', { bl_id: checking_user.id })
      .andWhere('list.blocked_id = :block_id', { block_id: user.id })
      .getOne();
    return !!cross_check;
  }

  public async singleBlacklistCheck(
    user: UserEntity,
    checking_user: { id: number },
  ): Promise<boolean> {
    const cross_check = await this.repository
      .createQueryBuilder('list')
      .where('list.blocking_id = :b_id', { b_id: user.id })
      .andWhere('list.blocked_id = :blo_id', { blo_id: checking_user.id })
      .getOne();
    return !!cross_check;
  }

  public async findByBlokingIdAndBlockedId(
    blocking_id: number,
    blocked_id: number,
  ): Promise<BlacklistEntity> {
    const blacklist = await this.repository
      .createQueryBuilder('list')
      .where('list.blocking_id = :b_id', { b_id: blocking_id })
      .andWhere('list.blocked_id = :blo_id', { blo_id: blocked_id })
      .getOne();

    if (!blacklist) {
      throw new BadRequestException('Blacklist not found.');
    }
    return blacklist;
  }

  public async findBlacklistIds(user: UserEntity) {
    const ids = await this.repository
      .createQueryBuilder('blacklist')
      .select('blacklist.blocked_id')
      .where('blacklist.blocking_id = :id', { id: user.id })
      .getMany();

    if (ids) {
      return ids.map((e) => e.blocked_id);
    }

    return ids;
  }

  public async findBlockedFrom(user: UserEntity) {
    const ids = await this.repository
      .createQueryBuilder('blacklist')
      .select('blacklist.blocking_id')
      .where('blacklist.blocked_id = :id', { id: user.id })
      .getMany();

    if (ids) {
      return ids.map((e) => e.blocking_id);
    }

    return ids;
  }
}
