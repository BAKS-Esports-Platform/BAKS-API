export interface Players {
  id: number;
  user_id: number;
  role: string;
  confirmed: boolean;
}

export interface TourTeams {
  id: number;
  name: string;
  slug: string;
  avatar?: string;
  header?: string;
  region: string;
  edited_at: string;
  players: Players[];
  invite: number;
}
