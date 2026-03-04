export class GameGroupData {
  constructor(private readonly data: string[]) {
    if (!this.data) {
      throw new Error('Data not found.');
    }
  }

  get all_group_set(): string[] {
    if (this.data.length > 0) {
      return this.data;
    }
    return null;
  }
}
