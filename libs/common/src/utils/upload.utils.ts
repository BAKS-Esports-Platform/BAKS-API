import { v4 as uuidv4 } from 'uuid';
import * as fs from 'fs';
import { BadRequestException } from '@nestjs/common';

export const STATIC_FILE_PATH = './files/public/';
const FilePath = {
  AVATAR_FILE_PATH: `${STATIC_FILE_PATH}images/avatars/`,
  ADMIN_FILE_PATH: `${STATIC_FILE_PATH}images/admins/`,
  TOURNAMENT_FILE_PATH: `${STATIC_FILE_PATH}images/tournaments/`,
  TEAMS_FILE_PATH: `${STATIC_FILE_PATH}images/teams/`,
  ADMIN_TABLE_PATH: `${STATIC_FILE_PATH}tables/`,
  ADMIN_JSON_PATH: `${STATIC_FILE_PATH}json/`,
} as const;

export type FilePath = (typeof FilePath)[keyof typeof FilePath];
export default FilePath;

export const editFileName = (req, file, callback) => {
  const lastDotIndex = file.originalname.lastIndexOf('.');
  const fileExtName = file.originalname.substring(lastDotIndex + 1);
  callback(null, `${uuidv4()}.${fileExtName}`);
};

export const imageFileFilter = (req, file, callback) => {
  const fileExtName = file.originalname.split('.')[1];
  if (
    !file.originalname.match(
      /\.(jpg|jpeg|jfif|png|gif|svg|webp|PNG|JPG|JPEG|JFIF|GIF|SVG|WEBP)$/,
    )
  ) {
    return callback(new BadRequestException(fileExtName), false);
  }
  callback(null, true);
};

export const csvFileFilter = (req, file, callback) => {
  const fileExtName = file.originalname.split('.')[1];
  if (!file.originalname.match(/\.(csv)$/)) {
    return callback(new BadRequestException(fileExtName), false);
  }
  callback(null, true);
};

export const updateFile = (model, updateDto, ...args) => {
  for (const val of args) {
    if (updateDto[val]) {
      try {
        if (fs.existsSync(`${STATIC_FILE_PATH}${model[val]}`)) {
          fs.unlinkSync(`${STATIC_FILE_PATH}${model[val]}`);
        }
        model[val] = updateDto[val];
      } catch (error) {
        console.error(error);
      }
    }
  }
  return model;
};

export const removeFIle = (file: string) => {
  if (fs.existsSync(`${file}`)) {
    fs.unlinkSync(`${file}`);
  }
  return true;
};
