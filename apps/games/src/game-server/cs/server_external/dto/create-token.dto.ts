import { IsArray, IsOptional, IsString } from 'class-validator';

export class AddExternalToken {
  @IsOptional()
  @IsString()
  account?: string;

  @IsArray()
  @IsString({ each: true })
  tokens: string[];
}

export class RemoveExternalToken {
  @IsString()
  tokenOrTokenId: string;
}
