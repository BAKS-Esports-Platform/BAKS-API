import { AbstractRepository, DataMsRequest, UserEntity } from '@app/common';
import { FriendlistEntity } from '@app/common/models/friendlist.entity';
import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class FriendlistRepository extends AbstractRepository<FriendlistEntity>(
  FriendlistEntity,
) {
  private readonly logger = new Logger(FriendlistRepository.name);

  public async findByFollowingIdAndFollowerId(
    following_id: number,
    follower_id: number,
  ): Promise<FriendlistEntity> {
    return await this.repository
      .createQueryBuilder('list')
      .where('list.following_id = :f_id', { f_id: following_id })
      .andWhere('list.follower_id = :flo_id', { flo_id: follower_id })
      .getOne();
  }

  public async cross_add_to_friendlist(
    following: UserEntity,
    follower: UserEntity,
  ): Promise<FriendlistEntity[]> {
    const first = new FriendlistEntity();
    const second = new FriendlistEntity();

    first.following_id = following;
    first.follower_id = follower;
    second.following_id = follower;
    second.follower_id = following;

    const save_first = await this.create(first);
    const save_second = await this.create(second);

    return [save_first, save_second];
  }

  public async cross_remove_from_friendlist(
    following_id: number,
    follower_id: number,
  ): Promise<void> {
    await this.remove({
      follower_id: follower_id,
      following_id: following_id,
    });
    await this.remove({
      follower_id: following_id,
      following_id: follower_id,
    });
  }

  public async findAllFriendlist(
    user: UserEntity,
  ): Promise<Record<string, FriendlistEntity[]>> {
    const friends = await this.repository
      .createQueryBuilder('friends')
      .leftJoinAndSelect('friends.follower_id', 'follower')
      .where('friends.following_id = :id', { id: user.id })
      .getMany();
    return DataMsRequest<FriendlistEntity[]>(friends);
  }
}
