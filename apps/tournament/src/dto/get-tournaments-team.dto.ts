import { PaginationDto } from '@app/common/contracts/pagination';

export class GetTourTeamRpcDto {
  team: string;
  query: PaginationDto;
}

export class DelTourTeamRpcDto {
  team: string;
  tournaments: number[];
}
