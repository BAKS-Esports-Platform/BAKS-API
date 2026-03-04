export class GameSoloData {
  constructor(private readonly data: string[]) {
    if (!this.data) {
      throw new Error('Data not found.');
    }
  }

  get all_sessions(): string[] {
    if (this.data.length > 0) {
      return this.data;
    }
    return null;
  }
}
