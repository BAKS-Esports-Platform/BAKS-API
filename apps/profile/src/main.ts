import { GeneralBootstrap, MicroservicesBootstrap } from '@app/common';
import { NestFactory } from '@nestjs/core';
import { NestExpressApplication } from '@nestjs/platform-express';
import { ProfileModule } from './profile.module';

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(ProfileModule);
  GeneralBootstrap.microserviceBootstrap(app, {
    queueConnect: MicroservicesBootstrap.Names.PROFILE_SERVICE,
    i18nOptions: {
      filterOptions: { detailedErrors: false },
      pipeOptions: { transform: true, whitelist: true },
    },
  });
  await app.listen(3010);
}
bootstrap();
