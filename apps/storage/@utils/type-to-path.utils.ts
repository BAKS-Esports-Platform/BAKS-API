import FilePath, { STATIC_FILE_PATH } from '@app/common/utils/upload.utils';
import { TYPEQUERY } from '../src/dto/storage-pagination.dto';

export function getPathByType(data: string) {
  switch (data) {
    case TYPEQUERY.table:
      return (data = FilePath.ADMIN_TABLE_PATH);
    case TYPEQUERY.image:
      return (data = FilePath.ADMIN_FILE_PATH);
    case TYPEQUERY.avatar:
      return (data = FilePath.AVATAR_FILE_PATH);
    case TYPEQUERY.teams:
      return (data = FilePath.TEAMS_FILE_PATH);
    case TYPEQUERY.tournaments:
      return FilePath.TOURNAMENT_FILE_PATH;
    case TYPEQUERY.json:
      return FilePath.ADMIN_JSON_PATH;
    default:
      return (data = STATIC_FILE_PATH);
  }
}
