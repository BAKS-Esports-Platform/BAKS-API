import { Injectable } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import * as fs from 'fs';
import { firstValueFrom } from 'rxjs';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class FileDownloadService {
  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {}

  async downloadFile(
    fileName: string,
    outputLocationPath: string,
  ): Promise<void> {
    const storageUrl =
      this.configService.getOrThrow<string>('STORAGE_URL_ADMIN');
    const url = `${storageUrl}/tables/${fileName}`;
    const writer = fs.createWriteStream(outputLocationPath);

    const response = await firstValueFrom(
      this.httpService.get(url, { responseType: 'stream' }),
    );

    response.data.pipe(writer);

    return new Promise((resolve, reject) => {
      writer.on('finish', resolve);
      writer.on('error', reject);
    });
  }
}
