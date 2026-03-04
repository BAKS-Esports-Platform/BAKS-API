import { MicroservicesBootstrap, CSVparser } from '@app/common';
import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import * as fs from 'fs';
import { I18nContext, I18nService } from 'nestjs-i18n';
import * as path from 'path';
import { FileDownloadService } from '../@utils/file-downloader.utils.service';
import { LanguageJSON } from './class/json.class';
import { validHeaders } from './class/parse.class';
import { AddLanguageDto, ParseCSVDto } from './dto/create-key-language.dto';
import { LanguagePaginationDto } from './dto/languages-pagination.dto';
import { UpdateLanguageDto } from './dto/update-key-language.dto';
import { KeyStatus, LanguagesEntity } from './entities/languages.entity';
import { LanguagesRepository } from './repository/languages.repository';
import { create_new_Json } from '../@utils/json-save.const';
import { ClientProxy } from '@nestjs/microservices';
import { catchError, lastValueFrom, of, tap } from 'rxjs';

@Injectable()
export class LanguagesService {
  constructor(
    @Inject(MicroservicesBootstrap.Names.AUTH_SERVICE)
    private readonly userClient: ClientProxy,
    private readonly languagesRepository: LanguagesRepository,
    private readonly i18nService: I18nService,
    private readonly csvParser: CSVparser,
    private readonly fileDownloadService: FileDownloadService,
  ) {}

  async findDublicate(name: string): Promise<LanguagesEntity> {
    const dublicate = await this.languagesRepository.findOne(
      {
        key: name,
      },
      {
        skipError: true,
      },
    );
    if (dublicate) {
      throw new BadRequestException(
        this.i18nService.t('errors.DUBLICATE', {
          args: { object_tran: 'errors.TRANS_KEY', dublicate: dublicate.key },
          lang: I18nContext.current().lang,
        }),
      );
    }
    return dublicate;
  }

  async create(
    addLanguageDto: AddLanguageDto,
    csv?: string,
  ): Promise<LanguagesEntity> {
    if (!csv) {
      await this.findDublicate(addLanguageDto.key);
    }
    return this.languagesRepository.create({
      ...addLanguageDto,
      edited_at: new Date(),
      csv_res: csv,
      status: KeyStatus.undef,
    });
  }

  async createFromCSV(parseCSVDto: ParseCSVDto) {
    const downloadPath = path.join(__dirname, 'temp', parseCSVDto.file_name);
    // Ensure the temp directory exists
    fs.mkdirSync(path.join(__dirname, 'temp'), { recursive: true });

    try {
      await this.fileDownloadService.downloadFile(
        parseCSVDto.file_name,
        downloadPath,
      );
    } catch (errors) {
      throw new BadRequestException(
        this.i18nService.t('errors.BAD_REQUEST_DEF', {
          lang: I18nContext.current().lang,
        }),
      );
    }
    const entries = await this.csvParser.parseCSV(downloadPath, validHeaders, {
      columnLowerCase: true,
    });
    return await Promise.all(
      entries.map(async (entry: AddLanguageDto) => {
        entry.author = parseCSVDto.author;
        try {
          return await this.languagesRepository.update(
            { key: entry.key },
            {
              ...entry,
              csv_res: parseCSVDto.file_name,
              status: KeyStatus.undef,
            },
          );
        } catch (errors) {
          return await this.create(entry, parseCSVDto.file_name);
        }
      }),
    );
  }

  async getAll(query: LanguagePaginationDto) {
    const allKeys = await this.languagesRepository.findAllFilter(query);
    if (allKeys.data.length === 0) {
      return allKeys;
    }
    const uniqueUserIds = [...new Set(allKeys.data.map((item) => item.author))];
    const userData = await this.userRpcRequest('take_users_info', {
      user: uniqueUserIds,
      fields: ['nickname', 'avatar', 'slug'],
      rpc: true,
    });
    const userDataMap = new Map(userData.map((user) => [user.id, user]));
    const updatedLanguagesData = allKeys.data.map((languages) => ({
      ...languages,
      author: userDataMap.get(languages.author),
    }));
    return { data: updatedLanguagesData, meta: allKeys.meta };
  }

  //Check findOne function work in DevServer, left it on 04-12
  async updateKey(id: number, updateLanguageDto: UpdateLanguageDto) {
    if (updateLanguageDto.key) {
      const exist_key = await this.languagesRepository.findOne(
        {
          key: updateLanguageDto.key,
        },
        {
          skipError: true,
        },
      );
      if (exist_key && exist_key.id != id) {
        throw new BadRequestException(
          this.i18nService.t('errors.DUBLICATE', {
            args: { object_tran: 'errors.TRANS_KEY', dublicate: exist_key.key },
            lang: I18nContext.current().lang,
          }),
        );
      }
    }
    return await this.languagesRepository.update(
      { id: id },
      {
        ...updateLanguageDto,
        status: KeyStatus.undef,
      },
    );
  }

  async uploadJson(server: KeyStatus.dev | KeyStatus.prod) {
    const key_status: KeyStatus[] = [KeyStatus.prod];
    const languageJSON = new LanguageJSON();
    const key_name: string[] = Object.keys(languageJSON);
    let key_status_new: KeyStatus = KeyStatus.undef;
    switch (server) {
      case KeyStatus.dev:
        key_status.push(KeyStatus.undef, KeyStatus.dev);
        key_name.splice(2, 2);
        key_status_new = KeyStatus.dev;
        break;
      case KeyStatus.prod:
        key_status.push(KeyStatus.dev);
        key_name.splice(0, 2);
        key_status_new = KeyStatus.prod;
        break;
      default:
        throw new BadRequestException(
          this.i18nService.t('errors.OPERATION_TRANS', {
            args: { operation: 'validation.JSON_CREATE' },
            lang: I18nContext.current().lang,
          }),
        );
    }
    const entityQuery = this.languagesRepository.repository
      .createQueryBuilder('entity')
      .select(['entity.key', 'entity.ru', 'entity.en', 'entity.id'])
      .where('entity.status IN (:...key_status)', { key_status });
    const _entityQuery = await entityQuery.getMany();

    for (const item of _entityQuery) {
      if (item.key) {
        languageJSON[key_name[0]][item.key] = item.ru;
        languageJSON[key_name[1]][item.key] = item.en;
      }
    }
    create_new_Json(languageJSON[key_name[0]], key_name[0]);
    create_new_Json(languageJSON[key_name[1]], key_name[1]);

    await entityQuery
      .update(LanguagesEntity)
      .set({ status: key_status_new })
      .whereInIds(_entityQuery.map((item) => item.id))
      .execute();
    return _entityQuery;
  }

  async removeKey(id: number) {
    return await this.languagesRepository.remove({ id: id });
  }

  async userRpcRequest(request: string, send_object: object) {
    const rpc_req = this.userClient.send(request, send_object).pipe(
      tap((data: any) => {
        return data;
      }),
      catchError(() => {
        return of(null);
      }),
    );
    return await lastValueFrom(rpc_req);
  }
}
