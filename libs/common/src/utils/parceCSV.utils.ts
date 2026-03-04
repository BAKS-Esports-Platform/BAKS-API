import { BadRequestException, Injectable } from '@nestjs/common';
import { I18nContext, I18nService } from 'nestjs-i18n';
import * as fs from 'fs';
import { parse } from 'csv-parse';
import { finished } from 'stream/promises';

class OptionsParser {
  columnLowerCase?: boolean;
}

const optionsHandlers: { [key: string]: (column: string) => string } = {
  columnLowerCase: (column) => column.toLowerCase(),
};

@Injectable()
export class CSVparser {
  constructor(private readonly i18nService: I18nService) {}

  async parseCSV(
    path: string,
    headerVal?: Record<string, any>,
    options?: OptionsParser,
  ) {
    if (!fs.existsSync(path)) {
      throw new BadRequestException(
        this.i18nService.t('errors.TABLE_NOT_EXIST', {
          lang: I18nContext.current().lang,
        }),
      );
    }

    const records: Record<string, any>[] = [];
    const parser = fs.createReadStream(path).pipe(
      parse({
        delimiter: ';',
        encoding: 'utf-8',
        from_line: 2,
        skip_empty_lines: true,
        group_columns_by_name: false,
        skip_records_with_error: true,
        columns: (header) =>
          header.map((column: string) => {
            if (headerVal && !headerVal[column]) {
              throw new BadRequestException(
                this.i18nService.t('errors.WRONG_DATA', {
                  lang: I18nContext.current().lang,
                }),
              );
            }
            for (const [key, handler] of Object.entries(optionsHandlers)) {
              if (options?.[key]) {
                return handler(column);
              }
            }
            return column;
          }),
      }),
    );

    parser.on('readable', function () {
      let record;
      while ((record = parser.read()) !== null) {
        records.push(record);
      }
    });

    await finished(parser);
    return records;
  }
}
