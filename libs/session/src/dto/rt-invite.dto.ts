import { TRtInvite } from '../contracts/rt-invite.interface';

export class RtInviteData {
  constructor(private readonly data: TRtInvite[]) {
    if (!this.data) {
      throw new Error('Data not found.');
    }
  }

  get all_invites(): TRtInvite[] {
    if (this.data && this.data.length > 0) {
      return this.data;
    }
    return null;
  }

  public get_invite(identity: string, id: string): TRtInvite {
    const invite = this.data.find(
      (invite: TRtInvite) => invite.identity === identity && invite.from === id,
    );
    return invite;
  }

  public get_invites_by_identity(identity: string): TRtInvite[] {
    const invite = this.data.filter(
      (invite: TRtInvite) => invite.identity === identity,
    );
    return invite;
  }

  public set_from(sessions: any[]) {
    for (const session of sessions) {
      const invite = this.data.find((i) => i.from == session.id.toString());
      if (invite) {
        invite.from = {
          id: session.id.toString(),
          nickname: session.nickname,
          avatar: session.avatar,
        };
      }
    }
  }
}
