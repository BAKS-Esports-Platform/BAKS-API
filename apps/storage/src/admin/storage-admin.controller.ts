import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { StorageAdminService } from './storage-admin.service';
import { CurrentUser, JwtGuard, UserEntity } from '@app/common';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import FilePath, {
  csvFileFilter,
  editFileName,
  imageFileFilter,
} from '@app/common/utils/upload.utils';
import { I18n, I18nContext } from 'nestjs-i18n';
import { AddToStorageDto } from '../dto/add-to-storage.dto';
import {
  AdminStoragePagination,
  AdminTagsPagination,
} from '../dto/storage-pagination.dto';
import { UpdateInStorageDto } from '../dto/update-in-storage.dto';
import { Permission } from '@app/common/guards/permission.guard';
import { ACCESS } from '@app/common/constants/applications-names.const';

@Controller('storage-admin')
export class StorageAdminController {
  constructor(private readonly storageAdminService: StorageAdminService) {}

  @Post()
  @UseGuards(JwtGuard, Permission.options('storage', ACCESS.post))
  @UseInterceptors(
    FileFieldsInterceptor([{ name: 'images' }], {
      storage: diskStorage({
        destination: FilePath.ADMIN_FILE_PATH,
        filename: editFileName,
      }),
      fileFilter: imageFileFilter,
      limits: { fileSize: 10 * 1024 * 1024 },
    }),
  )
  upload(
    @I18n() i18n: I18nContext,
    @Body() addToStorageDto: AddToStorageDto,
    @CurrentUser() user: UserEntity,
    @UploadedFiles() images: Express.Multer.File[],
  ) {
    if (!images['images']) {
      throw new BadRequestException(i18n.t('errors.FILES_NOT_UPLOAD'));
    }
    addToStorageDto.author = user;
    addToStorageDto.file_name = images['images'].map(
      (image: Express.Multer.File) => image.filename,
    );
    addToStorageDto.file_path = FilePath.ADMIN_FILE_PATH;
    return this.storageAdminService.uploadAdmin(addToStorageDto);
  }

  @Post('table')
  @UseGuards(JwtGuard, Permission.options('storage', ACCESS.post))
  @UseInterceptors(
    FileFieldsInterceptor([{ name: 'tables' }], {
      storage: diskStorage({
        destination: FilePath.ADMIN_TABLE_PATH,
        filename: editFileName,
      }),
      fileFilter: csvFileFilter,
    }),
  )
  uploadCSV(
    @I18n() i18n: I18nContext,
    @Body() addToStorageDto: AddToStorageDto,
    @CurrentUser() user: UserEntity,
    @UploadedFiles() tables: Express.Multer.File[],
  ) {
    if (!tables['tables']) {
      throw new BadRequestException(i18n.t('errors.FILES_NOT_UPLOAD'));
    }
    addToStorageDto.author = user;
    addToStorageDto.file_name = tables['tables'].map(
      (table: Express.Multer.File) => table.filename,
    );
    addToStorageDto.file_path = FilePath.ADMIN_TABLE_PATH;
    return this.storageAdminService.uploadAdmin(addToStorageDto);
  }

  @Get()
  @UseGuards(JwtGuard, Permission.options('storage', ACCESS.get))
  getStorage(@Query() query: AdminStoragePagination) {
    return this.storageAdminService.getStorage(query);
  }

  @Get('tags')
  @UseGuards(JwtGuard, Permission.options('storage', ACCESS.get))
  getTags(@Query() query: AdminTagsPagination) {
    return this.storageAdminService.getTags(query);
  }

  @Patch(':id')
  @UseGuards(JwtGuard, Permission.options('storage', ACCESS.update))
  updateAdmin(
    @Param('id') id: string,
    @CurrentUser() user: UserEntity,
    @Body() updateToStorageDto: UpdateInStorageDto,
  ) {
    updateToStorageDto.author = user;
    return this.storageAdminService.updateAdmin(+id, updateToStorageDto);
  }

  @Delete(':id')
  @UseGuards(JwtGuard, Permission.options('storage', ACCESS.delete))
  remove(@Param('id') id: string) {
    return this.storageAdminService.remove(+id);
  }
}
