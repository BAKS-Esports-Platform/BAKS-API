import { SupportLanguages } from '@app/common/languages';

export namespace UserPreference {
  export enum Sound {
    LOUD = 'loud',
    MID = 'mid',
    OFF = 'off',
  }

  export enum Theme {
    DARK = 'dark',
    LIGHT = 'light',
    DEFAULT = 'default',
  }

  export interface General {
    sound: Sound;
    language: SupportLanguages;
    theme: Theme;
  }

  export const defaultValues: General = {
    sound: Sound.MID,
    theme: Theme.DARK,
    language: SupportLanguages.EN,
  };
}
