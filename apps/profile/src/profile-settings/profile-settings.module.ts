import { Module } from '@nestjs/common';
import { UserSettingsController } from './profile-settings.controller';
import { UserSettingsService } from './profile-settings.service';
import { UserSetsRepository } from './repository/profile-setting.repository';

@Module({
  controllers: [UserSettingsController],
  providers: [UserSettingsService, UserSetsRepository],
  exports: [UserSettingsService, UserSetsRepository],
})
export class UserSettingsModule {}
