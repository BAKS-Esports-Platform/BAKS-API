import { IsArray, IsString } from 'class-validator';

export class CreateExternalWhitelistDto {
  @IsArray()
  @IsString({ each: true })
  steamIds: string[];
}
