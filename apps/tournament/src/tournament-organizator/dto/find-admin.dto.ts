import { IsInt, IsNotEmpty, IsString } from 'class-validator';

export class FindAdmin {
  @IsString()
  @IsNotEmpty()
  slug: string;

  @IsNotEmpty()
  @IsInt()
  user_id: number;
}
