import { Body, Controller, Param, Post } from '@nestjs/common';
import { PaymentLinkDto } from './dto/payment_link.dto';
import { PaymentsLinkService } from './payment_link.service';

@Controller('payment/link')
export class PaymentsLinkController {
  constructor(private readonly paymentService: PaymentsLinkService) {}

  @Post()
  async getLink(@Body() data: PaymentLinkDto) {
    return this.paymentService.getPaymentLink(data);
  }

  @Post(':id')
  async getPaymentInfo(@Param('id') id: string) {
    return this.paymentService.getPaymentInfo(id);
  }
}
