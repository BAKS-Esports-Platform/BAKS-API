import { PaymentLinkInterface } from 'apps/payments/src/contracts/payment_link.interface';
import { AlfaRegistType, AlfaStatusType } from './types';
import { request } from 'undici';
import { BadRequestException } from '@nestjs/common';

export class AlfaAPI
  implements PaymentLinkInterface<AlfaRegistType, AlfaStatusType>
{
  async get_payment_link(_body: FormData): Promise<AlfaRegistType> {
    const { body } = await request(
      'https://ecom.alfabank.by/payment/rest/register.do',
      {
        method: 'POST',
        body: _body as any,
      },
    );
    const response = (await body.json()) as any;
    if (response.errorCode) {
      throw new BadRequestException(response.errorMessage);
    }
    return response as AlfaRegistType;
  }

  async check_payment_status(_body: FormData): Promise<AlfaStatusType> {
    const { body } = await request(
      'https://ecom.alfabank.by/payment/rest/getOrderStatus.do',
      {
        method: 'POST',
        body: _body as any,
      },
    );
    const response = (await body.json()) as any;
    return response as AlfaStatusType;
  }
}
