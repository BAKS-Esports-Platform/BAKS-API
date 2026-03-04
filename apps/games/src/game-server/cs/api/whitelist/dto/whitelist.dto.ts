import { IsArray, IsString } from 'class-validator';

export class WhitelistDtoMultiple {
  @IsArray()
  @IsString({ each: true })
  steamIds: string[];
}

export class WhitelistDto {
  @IsString()
  steamId: string;
}

export class WhitelistCsvDto {
  @IsString()
  file_name: string;
}
