import { UserEntity } from '@app/common';
import { UserPreference } from '@app/common/data-types/interfaces/user-preference.interface';
import { Injectable } from '@nestjs/common';
import { isDeepStrictEqual } from 'util';
import { UserPreferenceDto } from './dto/preference.class';
import { UpdateUserSettingDto } from './dto/update-profile-setting.dto';
import { UserSetsRepository } from './repository/profile-setting.repository';

@Injectable()
export class UserSettingsService {
  constructor(
    private readonly userSetsRepo: UserSetsRepository,
    // private readonly i18nService: I18nService,
  ) {}

  async create() {
    return await this.userSetsRepo.create({
      hide_personal: false,
    });
  }

  async findPersonal(user: UserEntity) {
    return await this.userSetsRepo.findOneByUser(user.id, false);
  }

  async update(user: UserEntity, updateUserSettingDto: UpdateUserSettingDto) {
    const setting = await this.findPersonal(user);
    return await this.userSetsRepo.update(
      { id: setting.id },
      { ...updateUserSettingDto },
    );
  }

  async updatePreference(user: UserEntity, config: UserPreferenceDto) {
    const setting = await this.findPersonal(user);
    const updates = Object.entries(config)
      .filter(([, v]) => v !== undefined)
      .reduce(
        (acc, [k, v]) => ({ ...acc, [k]: v! }),
        {} as Partial<UserPreference.General>,
      );
    if (Object.keys(updates).length === 0) {
      return setting;
    }
    const base = setting.preference;
    const merged = { ...base, ...updates };
    if (isDeepStrictEqual(merged, base)) {
      return setting;
    }
    await this.userSetsRepo.update({ id: setting.id }, { preference: merged });
    return { ...setting, preference: merged };
  }
}
