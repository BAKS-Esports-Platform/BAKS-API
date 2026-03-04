import { BadRequestException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PaymentLinkDto, PlanType } from './dto/payment_link.dto';
import { PaymentsRepository } from '../../entities/payments.repository';
import { PaymentsEntity } from '../../entities/payments.entity';
import { v4 as uuidv4 } from 'uuid';
import { AlfaAPI } from './alfa_bank/alfa.api';
import { MailService } from '../../mail/mail.service';

@Injectable()
export class PaymentsLinkService {
  constructor(
    private readonly configServie: ConfigService,
    private readonly paymentRepository: PaymentsRepository,
    private readonly mailService: MailService,
  ) {}

  async getPaymentLink(data: PaymentLinkDto) {
    const payment = new PaymentsEntity();
    payment.created_at = new Date();
    payment.uid = uuidv4();
    payment.type = data.type;
    payment.amount = this.getAmount(data.type);
    payment.nickname = data.name;
    payment.email = data.email;

    const api = new AlfaAPI();
    const frm = new FormData();
    frm.set('userName', 'MILIA-FIT.BY-api');
    frm.set('password', '6?3~ZLTcw5');
    frm.set('orderNumber', payment.uid);
    frm.set('amount', payment.amount);
    frm.set('returnUrl', this.configServie.get('PAYMENT_REDIRECT'));

    const api_data = await api.get_payment_link(frm);
    if (api_data) {
      payment.pid = api_data.orderId;
      await this.paymentRepository.create(payment);
      return {
        url: api_data.formUrl,
      };
    }
    throw new BadRequestException(
      'Просим прощения. Обратитесь к администратору.',
    );
  }

  async getPaymentInfo(id: string) {
    const check = await this.paymentRepository.findOne(
      { pid: id },
      {
        skipError: true,
      },
    );

    if (!check) {
      throw new BadRequestException('Транзакция не найдена.');
    }

    if (check.status || check.error_status) {
      return check;
    }

    const api = new AlfaAPI();
    const frm = new FormData();
    frm.set('userName', 'MILIA-FIT.BY-api');
    frm.set('password', '6?3~ZLTcw5');
    frm.set('orderId', id);

    const api_data = await api.check_payment_status(frm);
    if (api_data) {
      if (api_data.ErrorCode == '6') {
        return api_data;
      }
      if (api_data.OrderNumber) {
        const payment = await this.paymentRepository.findOne(
          { uid: api_data.OrderNumber },
          {
            skipError: true,
          },
        );
        if (payment) {
          payment.status = api_data.OrderStatus;
          payment.error_status = api_data.ErrorCode;
          payment.message = api_data.ErrorMessage;
          this.paymentRepository.create(payment);
          if (payment.status === 2) {
            this.mailService.send(payment.email, payment);
          }
          return payment;
        }
      }
    }
    throw new BadRequestException(
      'Просим прощения. Обратитесь к администратору.',
    );
  }

  private getAmount(type: PlanType): string {
    switch (type) {
      case PlanType.MINIMUM:
        return '18900';
      case PlanType.STANDART:
        return '25900';
      case PlanType.VIP:
        return '36900';
      case PlanType.PLATINA:
        return '99900';
    }
  }
}
