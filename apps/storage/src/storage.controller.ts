import {
  CurrentUser,
  JwtGuard,
  RpcValidationLogFilter,
  UserEntity,
} from '@app/common';
import { StorageAppsGuard } from '@app/common/guards/storage-apps.guard';
import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  Post,
  Put,
  UploadedFile,
  UseFilters,
  UseGuards,
  UseInterceptors,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { I18n, I18nContext } from 'nestjs-i18n';
import FilePath, {
  editFileName,
  imageFileFilter,
} from '../../../libs/common/src/utils/upload.utils';
import {
  customDestination,
  getDestinationPath,
} from '../@utils/custom-path.utils';
import {
  AddToStorageDto,
  AppStorageDto,
  MicroAppStorage,
} from './dto/add-to-storage.dto';
import { FileNameStorage } from './dto/file-name.dto';
import { FileExist } from './guards/file-exist.guard';
import { OperationValidGuard } from './guards/operation.guard';
import { StorageService } from './storage.service';
import { RabitMQStorage } from './dto/storage-rabitmq.dto';
import { PaginationDto } from '@app/common/contracts/pagination';

@Controller('storage')
export class StorageController {
  constructor(private readonly storageService: StorageService) {}

  @Post('avatar')
  @UseGuards(JwtGuard)
  @UseInterceptors(
    FileInterceptor('image', {
      storage: diskStorage({
        destination: FilePath.AVATAR_FILE_PATH,
        filename: editFileName,
      }),
      fileFilter: imageFileFilter,
      limits: { fileSize: 4 * 1024 * 1024 },
    }),
  )
  upload(
    @I18n() i18n: I18nContext,
    @UploadedFile() image: Express.Multer.File,
    @Body() addToStorageDto: AddToStorageDto,
    @CurrentUser() user: UserEntity,
  ) {
    if (!image) {
      throw new BadRequestException(
        i18n.t('errors.FILE_NOT_UPLOAD', {
          args: { image: 'errors.AVATAR' },
        }),
      );
    }
    addToStorageDto.author = user;
    addToStorageDto.file_tags = ['u_avatar'];
    addToStorageDto.file_name = [image.filename];
    addToStorageDto.file_path = FilePath.AVATAR_FILE_PATH;
    return this.storageService.upload_avatar(addToStorageDto);
  }

  @Get('header')
  @UseGuards(JwtGuard)
  get_user_header(@Body() pagination: PaginationDto) {
    return this.storageService.get_user_header(pagination);
  }

  @Put('header')
  @UseGuards(JwtGuard)
  update_user_header(
    @Body() upHeaderDto: FileNameStorage,
    @CurrentUser() user: UserEntity,
  ) {
    return this.storageService.choose_header(upHeaderDto, user);
  }

  @Post('service/:app/:type/:slug')
  @UseInterceptors(
    FileInterceptor('image', {
      storage: diskStorage({
        destination: customDestination,
        filename: editFileName,
      }),
      fileFilter: imageFileFilter,
      limits: { fileSize: 4 * 1024 * 1024 },
    }),
  )
  @UseGuards(JwtGuard, OperationValidGuard, StorageAppsGuard)
  upload_team(
    @I18n() i18n: I18nContext,
    @UploadedFile() image: Express.Multer.File,
    @Param() params: MicroAppStorage,
    @CurrentUser() user: UserEntity,
    @Body() uploadImage: AppStorageDto,
  ) {
    if (!image) {
      throw new BadRequestException(
        i18n.t('errors.FILE_NOT_UPLOAD', {
          args: { image: 'errors.AVATAR' },
        }),
      );
    }
    uploadImage.file_name = image.filename;
    uploadImage.file_path = getDestinationPath(params.app);
    uploadImage.user = user;
    return this.storageService.uploadApp(params, uploadImage);
  }

  //create Get For server values images since february

  @UseGuards(FileExist)
  @MessagePattern('check_file_exist')
  async file_exist() {
    return true;
  }

  @UsePipes(new ValidationPipe({ transform: true }))
  @UseFilters(new RpcValidationLogFilter())
  @MessagePattern('check_file')
  async file_check(@Payload() file_info: RabitMQStorage) {
    console.log(file_info);
    return this.storageService.check_file(file_info);
  }
}
