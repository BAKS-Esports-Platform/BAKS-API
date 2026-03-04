// import { ApiCode } from '@app/shared/api/exceptions/code';
// import { ApiException } from '@app/shared/api/exceptions/http';
// import { ConfigService } from '@app/shared/env-config/env-config.service';
// import { Project } from '@app/shared/project.const';
// import { EvoLogger } from '@bebkovan/server-core';
// import { Injectable } from '@nestjs/common';
// import { EmailResponse } from '../contracts/interfaces/email-response.interface';
// import { IBalanceEmailService } from '../contracts/interfaces/email-services.interface';
// import { Mailer } from '../contracts/mail-service.contracts';
// import { SendGridEngineService } from '../mail_engine/sendgrid/engine.service';

// @Injectable()
// export class BalanceEmailService implements IBalanceEmailService {
//   private from: string;
//   private fe_url: string;
//   private template_deposit_success_id: string;

//   constructor(
//     private readonly mail: SendGridEngineService,
//     private readonly config: ConfigService,
//   ) {
//     this.fe_url = this.config.get('APP_FE_ORIGIN');
//     this.from = this.config.get('SENDGRID_FROM_EMAIL');
//     this.template_deposit_success_id = this.config.get(
//       'SENDGRID_DEPOSIT_SUCCESSFUL_EMAIL_TEMPLATE_ID',
//     );
//   }

//   async withdrawal(context: Mailer.TransactionContext): Promise<void> {
//     EvoLogger.warn(
//       BalanceEmailService.name,
//       'Fake ending withdrawal email:',
//       context,
//     );
//   }

//   async depositSuccess(
//     context: Mailer.TransactionContext,
//   ): Promise<EmailResponse> {
//     try {
//       await this.mail.getEngine().send({
//         to: context.email,
//         from: { email: this.from, name: Project.EmailSender },
//         subject: 'Deposit Successful',
//         templateId: this.template_deposit_success_id,
//         dynamicTemplateData: {
//           username: context.username,
//           frontendUrl: `${this.fe_url}`,
//           currency: context.currency,
//           amountFormatted: context.amountFormatted,
//         },
//       });
//       return {
//         status: true,
//         message:
//           'A confirmation message with the transaction receipt has been sent to your email',
//       };
//     } catch (error) {
//       throw new ApiException(ApiCode.MAILER_MAIL_NOT_SENT);
//     }
//   }
// }
