import { BadRequestException, Injectable } from '@nestjs/common';
import { FriendlistRepository } from '../../repository/friendlist.repository';
import { UserEntity } from '@app/common';

@Injectable()
export class RemoveService {
  constructor(private readonly friendlistRepository: FriendlistRepository) {}

  async deletePersonFromFriendlist(id: number, user: UserEntity) {
    const check_friend_list = await this.check_friendlist(id, user);

    if (!check_friend_list) {
      throw new BadRequestException('User not found in your friendlist.');
    }

    await this.friendlistRepository.cross_remove_from_friendlist(
      +check_friend_list.following_id,
      +check_friend_list.follower_id,
    );

    return { status: true, message: 'User delete from friendlist.' };
  }

  async deletePersonAfterBan(id: number, user: UserEntity): Promise<void> {
    const check_friend_list = await this.check_friendlist(id, user);

    if (!check_friend_list) {
      return;
    }

    return await this.friendlistRepository.cross_remove_from_friendlist(
      +check_friend_list.following_id,
      +check_friend_list.follower_id,
    );
  }

  private async check_friendlist(id: number, user: UserEntity) {
    return await this.friendlistRepository.findByFollowingIdAndFollowerId(
      user.id,
      id,
    );
  }
}
