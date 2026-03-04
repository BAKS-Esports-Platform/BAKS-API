import { BadRequestException, Injectable } from '@nestjs/common';
import { WhitelistCsvDto, WhitelistDto } from './dto/whitelist.dto';
import * as fs from 'fs';
import { RemoveWhitelistService } from './actions/remove.action';
import { AddWhitelistService } from './actions/add.action';
import * as path from 'path';
import { CSVparser } from '@app/common';
import { validHeaders } from './classes/parse.class';
import { FileDownloadService } from '../../@utils/file-downloader.utils.service';
import { PaginationDto } from '@app/common/contracts/pagination';
import { ServerWhitelistRepository } from '../../repositories/whitelist.repository';

@Injectable()
export class ServerWhitelistService {
  constructor(
    private readonly addActionService: AddWhitelistService,
    private readonly removeActionService: RemoveWhitelistService,
    private readonly csvParser: CSVparser,
    private readonly fileDownloadService: FileDownloadService,
    private readonly serverWhitelistRepository: ServerWhitelistRepository,
  ) {}

  async add(data: WhitelistDto) {
    return await this.addActionService.add(data);
  }

  async get_all(query: PaginationDto) {
    return await this.serverWhitelistRepository.findAll(query);
  }

  async parse_csv(whitelistCsvDto: WhitelistCsvDto) {
    const downloadPath = path.join(
      __dirname,
      'temp',
      whitelistCsvDto.file_name,
    );
    fs.mkdirSync(path.join(__dirname, 'temp'), { recursive: true });
    try {
      await this.fileDownloadService.downloadFile(
        whitelistCsvDto.file_name,
        downloadPath,
      );
    } catch (errors) {
      throw new BadRequestException(
        'An error occurred while trying to upload a file',
      );
    }
    const entries = await this.csvParser.parseCSV(downloadPath, validHeaders);
    return await Promise.all(
      entries.map(async (entry: WhitelistDto) => {
        return await this.add(entry);
      }),
    );
  }

  async remove(data: WhitelistDto) {
    return await this.removeActionService.remove(data);
  }

  async reAdd() {
    return await this.addActionService.reAdd();
  }
}
