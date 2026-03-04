import { GeneralBootstrap, RpcExceptionFilter } from '@app/common';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { ReportGuardModule } from './report_guard.module';

async function bootstrap() {
  const app =
    await NestFactory.create<NestExpressApplication>(ReportGuardModule);

  GeneralBootstrap.microserviceBootstrap(app, {
    i18nOptions: {
      filterOptions: { detailedErrors: false },
      pipeOptions: { transform: true, whitelist: true },
    },
  });

  app.useGlobalFilters(new RpcExceptionFilter());
  await app.listen(3042);
}
bootstrap();
