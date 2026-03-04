import { IsPowerOf, UserEntity } from '@app/common';
import { PickType } from '@nestjs/mapped-types';
import { Type } from 'class-transformer';
import {
  ArrayNotEmpty,
  ArrayUnique,
  IsArray,
  IsEnum,
  IsInstance,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { i18nValidationMessage } from 'nestjs-i18n';
import {
  TournamentBracketFormatGroup,
  TournamentBracketFormatPlayOff,
  TournamentCompetitiveDutyFormat,
  TournamentGames,
  TournamentRegularGamesGroup,
  TournamentRegularGamesPlayoff,
  TournamentServerRegion,
} from '../entities/tournament-settings.entity';

/**
 * The global abstract create DTO for setting the most frequently occurring
 * parameters in other DTO from the tournament settings.
 */
export class AbstractTournamentCreateDto {
  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.TRANSLATED', {
      prop: 'validation.ABSTRACT_NAME_DTO',
    }),
  })
  @IsNotEmpty({
    message: i18nValidationMessage('validation.NOT_EMPTY.TRANSLATED', {
      prop: 'validation.ABSTRACT_NAME_DTO',
    }),
  })
  name!: string;

  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.TRANSLATED', {
      prop: 'validation.ABSTRACT_DESCRIPTION_DTO',
    }),
  })
  @IsOptional()
  description: string;

  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.TRANSLATED', {
      prop: 'validation.ABSTRACT_SERVER_DTO',
    }),
  })
  @IsOptional()
  server_value: string;

  @IsInt({
    message: i18nValidationMessage('validation.NOT_NUMBER.TRANSLATED', {
      prop: 'validation.ABSTRACT_SERVER_DTO',
    }),
  })
  @IsOptional()
  players_team: number;

  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.TRANSLATED', {
      prop: 'validation.ABSTRACT_SERVER_DTO',
    }),
  })
  @IsOptional()
  image: string;

  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.TRANSLATED', {
      prop: 'validation.ABSTRACT_ADMIN_COMMENT_DTO',
    }),
  })
  @MaxLength(500, {
    message: i18nValidationMessage('validation.MAX.TRANSLATED', {
      prop: 'validation.ABSTRACT_ADMIN_COMMENT_DTO',
    }),
  })
  @IsOptional()
  admin_comment: string;

  @IsOptional()
  author: UserEntity;

  // @IsEnum(ParametrStatus, {
  //   message: i18nValidationMessage('validation.NOT_ENUM', {
  //     prop: 'validation.ABSTRACT_STATUS_DTO',
  //
  //   }),
  // })
  // @IsNotEmpty({
  //   message: i18nValidationMessage('validation.NOT_EMPTY.TRANSLATED', {
  //     prop: 'validation.ABSTRACT_STATUS_DTO',
  //   }),
  // })
  // status!: ParametrStatus;
}

/**
 * DTO to create tournament settings for a tournament.
 */
export class TournamentSettingsCreateDto {
  @IsOptional()
  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.TRANSLATED', {
      prop: 'validation.TOURNAMENT_SETTINGS_NAME',
    }),
  })
  name: string;

  @IsInt({
    message: i18nValidationMessage('validation.NOT_NUMBER.TRANSLATED', {
      prop: 'validation.MAX_PARTICIPANTS',
    }),
  })
  @Min(2, {
    message: i18nValidationMessage('validation.MIN.TRANSLATED', {
      prop: 'validation.MAX_PARTICIPANTS',
    }),
  })
  @Max(2048, {
    message: i18nValidationMessage('validation.MAX.TRANSLATED', {
      prop: 'validation.MAX_PARTICIPANTS',
    }),
  })
  @IsNotEmpty({
    message: i18nValidationMessage('validation.NOT_EMPTY.TRANSLATED', {
      prop: 'validation.MAX_PARTICIPANTS',
    }),
  })
  @IsPowerOf(2, {
    message: i18nValidationMessage('validation.POWER.TRANSLATED', {
      prop: 'validation.TEAM_NUMBER',
      pow: 2,
    }),
  })
  max_participants: number;

  @IsOptional()
  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.TRANSLATED', {
      prop: 'validation.ABSTRACT_DESCRIPTION_DTO',
    }),
  })
  description: string;

  @IsOptional()
  @IsString({
    message: i18nValidationMessage('validation.NOT_STRING.TRANSLATED', {
      prop: 'validation.ABSTRACT_ADMIN_COMMENT_DTO',
    }),
  })
  @MaxLength(500, {
    message: i18nValidationMessage('validation.MAX.TRANSLATED', {
      prop: 'validation.ABSTRACT_ADMIN_COMMENT_DTO',
    }),
  })
  admin_comment: string;

  @IsOptional()
  author: UserEntity;

  @IsInt({
    message: i18nValidationMessage('validation.NOT_NUMBER.TRANSLATED', {
      prop: 'validation.TOURNAMENT_GAMES',
    }),
  })
  @IsNotEmpty({
    message: i18nValidationMessage('validation.NOT_EMPTY.TRANSLATED', {
      prop: 'validation.TOURNAMENT_GAMES',
    }),
  })
  game: number;

  @IsInt({
    message: i18nValidationMessage('validation.NOT_NUMBER.TRANSLATED', {
      prop: 'validation.DUTY_FORMAT',
    }),
  })
  @IsNotEmpty({
    message: i18nValidationMessage('validation.NOT_EMPTY.TRANSLATED', {
      prop: 'validation.DUTY_FORMAT',
    }),
  })
  duty: number;

  @IsOptional()
  @IsInt({
    message: i18nValidationMessage('validation.NOT_NUMBER.TRANSLATED', {
      prop: 'validation.GROUP_STAGE_MATCHES',
    }),
  })
  group_format: number;

  @IsOptional()
  @IsInt({
    message: i18nValidationMessage('validation.NOT_NUMBER.TRANSLATED', {
      prop: 'validation.PLAYOFF_STAGE_MATCHES',
    }),
  })
  playoff_format: number;

  @IsOptional()
  @IsInt({
    message: i18nValidationMessage('validation.NOT_NUMBER.TRANSLATED', {
      prop: 'validation.GROUP_STAGE',
    }),
  })
  group_bracket: number;

  @IsOptional()
  @IsInt({
    message: i18nValidationMessage('validation.NOT_NUMBER.TRANSLATED', {
      prop: 'validation.PLAYOFF_STAGE',
    }),
  })
  playoff_bracket: number;

  @IsArray({
    message: i18nValidationMessage('validation.NOT_ARRAY.TRANSLATED', {
      prop: 'validation.TOURNAMNET_REGIONS',
    }),
  })
  @ArrayUnique({
    message: i18nValidationMessage('validation.NOT_UNIQUE_ARRAY.TRANSLATED', {
      prop: 'validation.TOURNAMNET_REGIONS',
    }),
  })
  @ArrayNotEmpty({
    message: i18nValidationMessage('validation.NOT_EMPTY_ARRAY.TRANSLATED', {
      prop: 'validation.TOURNAMNET_REGIONS',
    }),
  })
  @IsNumber(
    {},
    {
      each: true,
      message: i18nValidationMessage(
        'validation.NOT_NUMBER_NESTED.TRANSLATED',
        {
          prop: 'validation.TOURNAMNET_REGIONS',
        },
      ),
    },
  )
  regions: number[];
}

/**
 * Tournament settings main class
 */
export class TournamentSettingsClass extends PickType(
  TournamentSettingsCreateDto,
  ['name', 'max_participants', 'author', 'description', 'admin_comment'],
) {
  @IsInstance(TournamentGames, {
    message: i18nValidationMessage('validation.NOT_INSTANCE.TRANSLATED', {
      prop: 'validation.TOURNAMENT_GAMES',
    }),
  })
  @IsNotEmpty({
    message: i18nValidationMessage('validation.NOT_EMPTY.TRANSLATED', {
      prop: 'validation.TOURNAMENT_GAMES',
    }),
  })
  game: TournamentGames;

  @IsInstance(TournamentCompetitiveDutyFormat, {
    message: i18nValidationMessage('validation.NOT_INSTANCE.TRANSLATED', {
      prop: 'validation.DUTY_FORMAT',
    }),
  })
  @IsNotEmpty({
    message: i18nValidationMessage('validation.NOT_EMPTY.TRANSLATED', {
      prop: 'validation.NOT_INSTANCE',
    }),
  })
  duty: TournamentCompetitiveDutyFormat;

  @IsOptional()
  @IsInstance(TournamentRegularGamesGroup, {
    message: i18nValidationMessage('validation.NOT_INSTANCE.TRANSLATED', {
      prop: 'validation.GROUP_STAGE_MATCHES',
    }),
  })
  group_format: TournamentRegularGamesGroup;

  @IsOptional()
  @IsInstance(TournamentRegularGamesPlayoff, {
    message: i18nValidationMessage('validation.NOT_INSTANCE.TRANSLATED', {
      prop: 'validation.PLAYOFF_STAGE_MATCHES',
    }),
  })
  playoff_format: TournamentRegularGamesPlayoff;

  @IsOptional()
  @IsInstance(TournamentBracketFormatGroup, {
    message: i18nValidationMessage('validation.NOT_INSTANCE.TRANSLATED', {
      prop: 'validation.GROUP_STAGE',
    }),
  })
  group_bracket: TournamentBracketFormatGroup;

  @IsOptional()
  @IsInstance(TournamentBracketFormatPlayOff, {
    message: i18nValidationMessage('validation.NOT_INSTANCE.TRANSLATED', {
      prop: 'validation.PLAYOFF_STAGE',
    }),
  })
  playoff_bracket: TournamentBracketFormatPlayOff;

  @IsArray({
    message: i18nValidationMessage('validation.NOT_ARRAY.TRANSLATED', {
      prop: 'validation.TOURNAMNET_REGIONS',
    }),
  })
  @ValidateNested({
    each: true,
    message: i18nValidationMessage('validation.NOT_NESTED_FORMAT'),
  })
  @Type(() => TournamentServerRegion)
  @ArrayUnique(
    {},
    {
      message: i18nValidationMessage('validation.NOT_UNIQUE_ARRAY.TRANSLATED', {
        prop: 'validation.TOURNAMNET_REGIONS',
      }),
    },
  )
  @ArrayNotEmpty({
    message: i18nValidationMessage('validation.NOT_EMPTY_ARRAY.TRANSLATED', {
      prop: 'validation.TOURNAMNET_REGIONS',
    }),
  })
  regions: TournamentServerRegion[];
}
