import FilePath from '@app/common/utils/upload.utils';
import * as fs from 'fs';

export const create_new_Json = (model, file_name: string) => {
  try {
    const json_name = file_name + '.json';
    if (!fs.existsSync(FilePath.ADMIN_JSON_PATH + 'translate-keys/')) {
      fs.mkdirSync(FilePath.ADMIN_JSON_PATH + 'translate-keys/');
    }
    if (
      fs.existsSync(FilePath.ADMIN_JSON_PATH + 'translate-keys/' + json_name)
    ) {
      fs.unlinkSync(FilePath.ADMIN_JSON_PATH + 'translate-keys/' + json_name);
    }
    fs.appendFile(
      FilePath.ADMIN_JSON_PATH + 'translate-keys/' + json_name,
      JSON.stringify(model),
      function (err) {
        if (err) throw err;
      },
    );
  } catch (error) {
    console.error(error);
  }
};
