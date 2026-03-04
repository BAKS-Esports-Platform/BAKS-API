export enum ErrorTypeEnum {
  bad_request = 'BAD_REQUEST',
  validation = 'VALIDATION_ERROR',
  throttle = 'TOO_MANY_REQUESTS_ERROR',
  session = 'SESSION_NOT_FOUND',
  forbidden = 'FORBIDDEN',
  unauthorized = 'UNAUTHORIZED',
  self = 'SELF_ERROR',

  lobby_not_found = 'LOBBY:NOT_FOUND',
  lobby_is_full = 'LOBBY:IS_FULL',
  ur_not_a_mamber = 'MEMBER_NOT_EXIST',
  in_lobby = 'LOBBY:IN_LOBBY',
  leave_lobby = 'LOBBY:EXIST',
  cant_invite_offline_user = 'LOBBY:CANT_INVITE_OFFLINE_USER',
  invite_not_found = 'INVITE:NOT_FOUND',
  invite_exist = 'INVITE:EXIST',
}
