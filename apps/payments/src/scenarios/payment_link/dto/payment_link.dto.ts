import { IsEmail, IsEnum, IsString } from 'class-validator';

export enum PlanType {
  MINIMUM = 'MINIMUM',
  STANDART = 'STANDART',
  VIP = 'VIP',
  PLATINA = 'PLATINA',
}

export class PaymentLinkDto {
  @IsString()
  name: string;

  @IsEmail()
  email: string;

  @IsEnum(PlanType)
  type: PlanType;
}
