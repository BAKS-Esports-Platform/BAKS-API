import { Controller, Get, Param, ParseIntPipe } from '@nestjs/common';
import { TournamentGamesService } from '../../services/tournamentGames.service';

@Controller('tournament-matches')
export class TournamentsGamesHttpController {
  constructor(
    private readonly tournamentGamesService: TournamentGamesService,
  ) {}

  @Get(':tournamentId')
  async findTournamentMatches(
    @Param('tournamentId', ParseIntPipe) tournamentId: number,
  ) {
    return this.tournamentGamesService.findTournamentMatches(tournamentId);
  }
}
