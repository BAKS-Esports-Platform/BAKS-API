import { Expose } from 'class-transformer';

export class NewsAuthor {
  @Expose()
  id: number;
  @Expose()
  nickname: string;
  @Expose()
  avatar: string;
}
