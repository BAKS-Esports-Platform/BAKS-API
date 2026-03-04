import { BadRequestException, Injectable } from '@nestjs/common';
import * as path from 'path';
import * as fs from 'fs';
import {
  ConfigCsvDto,
  CreateGameServerMode,
  GameServerModeSettings,
} from '../@dto/create.dto';
import { PaginationDto } from '@app/common/contracts/pagination';
import { CreateConfigService } from './actions/create.action';
import { DeleteConfigService } from './actions/delete.action';
import { GetConfigService } from './actions/get.action';
import { FileDownloadService } from '../../@utils/file-downloader.utils.service';
import { CSVparser } from '@app/common';
import { validHeadersMode } from './classes/parse.class';

@Injectable()
export class GameServerModeService {
  constructor(
    private readonly createActionService: CreateConfigService,
    private readonly deleteActionService: DeleteConfigService,
    private readonly fileDownloadService: FileDownloadService,
    private readonly csvParser: CSVparser,
    private readonly getActionService: GetConfigService,
  ) {}

  async create(mode: CreateGameServerMode) {
    return await this.createActionService.create_config(mode);
  }

  async parse_csv(configCsvDto: ConfigCsvDto) {
    const downloadPath = path.join(__dirname, 'temp', configCsvDto.file_name);
    fs.mkdirSync(path.join(__dirname, 'temp'), { recursive: true });
    try {
      await this.fileDownloadService.downloadFile(
        configCsvDto.file_name,
        downloadPath,
      );
    } catch (errors) {
      throw new BadRequestException(
        'An error occurred while trying to upload a file',
      );
    }
    const entries = await this.csvParser.parseCSV(
      downloadPath,
      validHeadersMode,
    );
    const settingsCsv: GameServerModeSettings[] = entries.map(
      (entry: Record<string, any>) => ({
        key: entry.key,
        value: isNaN(Number(entry.value)) ? entry.value : Number(entry.value),
      }),
    );
    const modeCsv = new CreateGameServerMode();
    modeCsv.name = configCsvDto.name;
    modeCsv.label = configCsvDto.label;
    modeCsv.settings = settingsCsv;

    return await this.create(modeCsv);
  }

  async get_all(query: PaginationDto) {
    return await this.getActionService.get_internal_config(query);
  }

  async get_external_config(id: number) {
    return await this.getActionService.get_external_config(id);
  }

  async delete_mode(id: number) {
    return await this.deleteActionService.delete_config(id);
  }
}
