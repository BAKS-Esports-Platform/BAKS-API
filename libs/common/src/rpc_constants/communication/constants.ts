export namespace CommunicationRpc {
  export namespace Games {
    export const GAME_QUEUE_STATUS = 'communication:games:game_queue_status';
    export const SEND_ACCEPT = 'communication:games:send_accept_request';
    export const GAME_DECLINE = 'communication:games:game_decline';
    export const BACK_TO_QUEUE = 'communication:games:back_to_queue';
    export const BAN_MAP = 'communication:games:ban_map';
    export const SERVER_STARTS = 'communication:games:server_starts';
    export const SERVER_STARTED = 'communication:games:server_started';
    export const SERVER_FINISHED = 'communication:games:server_finished';
    export const RATING_READY = 'communication:games:rating_ready';
    export const GAME_CANCELED = 'communication:games:game_canceled';
  }

  export namespace Notification {
    export const NEW_REQUEST = 'new_request';
  }

  export namespace Social {
    export const NEW_FRIEND = 'communication:new_friend';
    export const BAN_USER = 'communication:ban';
    export const UNBAN_USER = 'communication:unban';
  }

  export namespace Public {
    export const WARMAP_UPDATE = 'communication:public:warmap_update';
    export const ONLINE_UPDATE = 'communicaiton:public:online_update';
    export const OFFLINE_UPDATE = 'communicaiton:public:offline_update';
  }
}

export namespace RpcHandlers {
  export namespace Games {
    export const START_TOURNAMENT_GAME = 'games:start_tournament_game';
    export const DELETE_PACK = 'games:delete_pack';
    export const DELETE_PACK_HEAP = 'games:delete_pack_heap';
    export const UPDATE_STAGE = 'games:update_stage_started_game';
    export const START_DEBATE = 'games:game_begin';
    export const GAME_CANCELED = 'games:came_canceled';
  }
  export namespace Server {
    export const START_SERVER = 'server:game:start';
    export const ADD_TO_WHITELIST = 'server:whitelist:add';
    export const SERVER_GAME_STOP = 'server:game:stop';
  }
}

export namespace HistoryRpc {
  export const SAVE_HISTORY = 'history:save';
  export const UPDATE_RATING_HISTORY = 'history:update:rating';
}
