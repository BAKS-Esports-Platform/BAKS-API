import { RequestEntity, UserEntity } from '@app/common';
import { instanceToPlain } from 'class-transformer';

type TFolowers = {
  following_id: number;
  follower_id: number;
};
// MVP
export class SearchUserData {
  constructor(
    private users: UserEntity[],
    private data: RequestEntity[],
    private blacklist_ids: { id: number }[],
    private friendlist_ids: { id: number }[],
  ) {}

  public prepareData(id: number): UserEntity[] {
    const data = [];
    const frendlist_ids = this.friendlist_ids.map((f) => f.id);

    for (const user of this.users) {
      const request = this.data.find((v) => v.toId === user.id);
      const blacklist = this.blacklist_ids.find((v) => v.id === user.id);
      const request_entity = Object.assign(new RequestEntity(), request);

      const followers = user.followers as unknown as TFolowers[];
      const followers_ids = followers.map((u) => u.following_id);

      const mutual_friends = frendlist_ids.filter((x) =>
        followers_ids.includes(x),
      );
      delete user.followers;
      data.push({
        ...user,
        request: request ? instanceToPlain(request_entity) : null,
        blacklist: blacklist ? true : false,
        isFriend: followers.find((u) => u.following_id === id) ? true : false,
        mutual_friends: mutual_friends.length,
      });
    }
    return data;
  }
}
