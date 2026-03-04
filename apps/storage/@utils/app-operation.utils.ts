import { MicroApp } from '@app/common/data-types/enums/microapp.enum';
import { Operation } from '../src/dto/add-to-storage.dto';

const microAppOperations = {
  [MicroApp.teams]: [Operation.team_header, Operation.team_avatar],
  [MicroApp.tournaments]: [
    Operation.org_header,
    Operation.org_avatar,
    Operation.tour_header,
    Operation.tour_avatar,
  ],
};

export function isOperationValid(
  operation: Operation,
  microApp: MicroApp,
): boolean {
  const operations = microAppOperations[microApp];
  return operations ? operations.includes(operation) : false;
}
