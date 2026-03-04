export interface SteamConfigOptions {
  /**
   *  Site name displayed to users on logon.
   */
  realm?: string | null;
  /**
   *  Your return route.
   */
  returnUrl: string; //
  /**
   *  Steam API key.
   */
  apiKey: string;
}
