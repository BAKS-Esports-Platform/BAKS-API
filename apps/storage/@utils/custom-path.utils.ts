import { MicroApp } from '@app/common/data-types/enums/microapp.enum';
import FilePath from '@app/common/utils/upload.utils';
import { BadRequestException } from '@nestjs/common';
import * as fs from 'fs';

export const customDestination = (req, file, callback) => {
  const app = req.params.app;
  const destinationPath = getDestinationPath(app);
  fs.mkdirSync(destinationPath, { recursive: true }); // Ensure the directory exists
  callback(null, destinationPath);
};

export function getDestinationPath(app: MicroApp): string {
  switch (app) {
    case MicroApp.teams:
      return FilePath.TEAMS_FILE_PATH;
    case MicroApp.tournaments:
      return FilePath.TOURNAMENT_FILE_PATH;
    default:
      throw new BadRequestException('Wrong url params');
  }
}
