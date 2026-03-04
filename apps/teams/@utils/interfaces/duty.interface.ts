export enum DutyEnum {
  duo = '2x2',
  penta = '5x5',
  default = 'default',
}

export function getDutyNumber(duty: DutyEnum): number {
  switch (duty) {
    case DutyEnum.duo:
      return 2;
    case DutyEnum.penta:
      return 5;
    case DutyEnum.default:
      return 10;
    default:
      return null;
  }
}
export function MaxPlayersDuty(duty: DutyEnum): number {
  switch (duty) {
    case DutyEnum.duo:
      return 4;
    case DutyEnum.penta:
      return 10;
    case DutyEnum.default:
      return 10;
    default:
      return null;
  }
}
