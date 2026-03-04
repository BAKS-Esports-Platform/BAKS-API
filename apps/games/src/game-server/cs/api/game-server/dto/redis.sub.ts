export class WarmupRedisSub {
  private readonly channel_array = [];
  private readonly channelParts = [];
  private readonly TOURNAMENT_KEYSPACE_CHUNK = 7;

  constructor(private readonly channel: string) {
    if (channel.length === 0) {
      throw new Error('Empty String.');
    }
    this.channel_array = this.channel.split(':');
    if (this.channel_array.length == 0) {
      throw new Error('Invalid Redis Key format.');
    }
    this.channelParts = this.channel_array.slice(2);
  }

  get identity(): string {
    return this.channel_array[2];
  }

  get pack(): string {
    if (this.isTournament()) {
      return this.channelParts.slice(1, 5).join(':');
    }
    return this.channel_array[3];
  }

  get redisServerKey(): string {
    if (this.isTournament()) {
      return this.channelParts.slice(0, 5).join(':');
    }
    if (this.isCompetitive()) {
      return this.channelParts.slice(0, 2).join(':');
    }
    return this.channelParts[0];
  }

  public isCompetitive(): boolean {
    return !!this.pack;
  }

  public isTournament(): boolean {
    if (this.channel_array.length !== this.TOURNAMENT_KEYSPACE_CHUNK) {
      return false;
    }
    if (this.channel_array[3] !== 'tournament') {
      return false;
    }
    return true;
  }
}
