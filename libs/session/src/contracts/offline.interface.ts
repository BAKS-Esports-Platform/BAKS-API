export interface OfflineInterface {
  init_offline(session_id: string): Promise<any>;
  remove_offline(session_id: string): Promise<boolean>;
}
