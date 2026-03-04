import {
  MicroservicesBootstrap,
  ReturnMessageDef,
  UserEntity,
} from '@app/common';
import { MicroApp } from '@app/common/data-types/enums/microapp.enum';
import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';
import { I18nContext, I18nService } from 'nestjs-i18n';
import { removeFIle } from '../../../libs/common/src/utils/upload.utils';
import {
  AddToStorageDto,
  AppStorageDto,
  MicroAppStorage,
} from './dto/add-to-storage.dto';
import { FileNameStorage } from './dto/file-name.dto';
import { TYPEQUERY } from './dto/storage-pagination.dto';
import { StorageEntity } from './entities/storage.entity';
import { ResourceEnum } from './interfaces/author.interface';
import { StorageRepository } from './repository/storage.repository';
import { RabitMQStorage } from './dto/storage-rabitmq.dto';
import { PaginationDto } from '@app/common/contracts/pagination';
import { adaptImageUrl } from '../@utils/crop-image.utils';

@Injectable()
export class StorageService {
  constructor(
    public readonly storageRepository: StorageRepository,
    private readonly i18nService: I18nService,
    @Inject(MicroservicesBootstrap.Names.PROFILE_SERVICE)
    private readonly profileService: ClientProxy,
    @Inject(MicroservicesBootstrap.Names.TOURNAMENT_SERVICE)
    private readonly tourService: ClientProxy,
    @Inject(MicroservicesBootstrap.Names.TEAM_SERVICE)
    private readonly teamService: ClientProxy,
  ) {}

  async upload_avatar(
    addDto: AddToStorageDto,
  ): Promise<StorageEntity | StorageEntity[]> {
    const indentity = await this.storageRepository.findIndentity(
      addDto.author.avatar,
      { resource: ResourceEnum.user_av, user_id: addDto.author.id },
    );

    const image_file_name = adaptImageUrl(
      addDto.file_name[0],
      addDto.coordinates,
    );
    if (indentity) {
      removeFIle(indentity.file_path + indentity.file_name);
      this.profileService.emit('update_storage_user', {
        file_name: image_file_name,
        user_id: addDto.author.id,
        resource: ResourceEnum.user_av,
      });
      const image_info = await this.storageRepository.update(
        { id: indentity.id },
        { file_name: addDto.file_name[0] },
      );
      return { ...image_info, file_name: image_file_name };
    } else {
      this.profileService.emit('update_storage_user', {
        file_name: image_file_name,
        user_id: addDto.author.id,
        resource: ResourceEnum.user_av,
      });
      const image_info = await this.save(addDto, ResourceEnum.user_av);
      return { ...image_info, file_name: image_file_name };
    }
  }

  async get_user_header(pagination: PaginationDto) {
    return this.storageRepository.findAll(pagination, {
      customQuery: {
        query: (qb) => {
          return qb.andWhere('entity.author @> :resourceFilter', {
            resourceFilter: { resource: 'user_header' },
          });
        },
      },
    });
  }

  async choose_header(file: FileNameStorage, user: UserEntity) {
    const check_exist = await this.storageRepository.getExistFile({
      file_name: file.file_name,
      type: TYPEQUERY.image,
      resource: ResourceEnum.user_head,
    });
    if (!check_exist) {
      throw new BadRequestException(
        this.i18nService.t('errors.BAD_REQUEST_DEF', {
          lang: I18nContext.current().lang,
        }),
      );
    }
    this.profileService.emit('update_storage_user', {
      file_name: file.file_name,
      user_id: user.id,
      resource: ResourceEnum.user_head,
    });
    const answer: ReturnMessageDef = {
      status: true,
      message: this.i18nService.t('messages.OPERATION_SUCCESS.TRANSLATED', {
        args: {
          prop: 'messages.USER_HEADER',
        },
        lang: I18nContext.current().lang,
      }),
    };
    return answer;
  }

  async uploadApp(
    params: MicroAppStorage,
    addDto: AppStorageDto,
  ): Promise<StorageEntity> {
    const image_file_name = adaptImageUrl(addDto.file_name, addDto.coordinates);
    try {
      switch (params.app) {
        case MicroApp.tournaments:
          this.tourService.emit('update_image_org', {
            type: params.type,
            slug: params.slug,
            file: image_file_name,
          });
          break;
        case MicroApp.teams:
          this.teamService.emit('update_image_team', {
            type: params.type,
            slug: params.slug,
            file: image_file_name,
          });
          break;
        default:
          removeFIle(addDto.file_path + addDto.file_name);
          throw new BadRequestException('Wrong parameters');
      }
      const tourn = await this.storageRepository.findEntryApp({
        ...params,
        resource: ResourceEnum.app,
      });
      if (tourn) {
        removeFIle(addDto.file_path + tourn.file_name);
        const image_info = await this.storageRepository.update(
          { file_name: tourn.file_name },
          {
            file_name: addDto.file_name,
            file_tags: [params.type],
            author: {
              resource: ResourceEnum.app,
              type: params.type,
              user_id: addDto.user.id,
              app: params.app,
              slug: params.slug,
            },
          },
        );
        return { ...image_info, file_name: image_file_name };
      }
      const image_info = await this.storageRepository.create({
        ...addDto,
        file_tags: [params.type],
        author: {
          resource: ResourceEnum.app,
          user_id: addDto.user.id,
          type: params.type,
          app: params.app,
          slug: params.slug,
        },
        created_at: new Date(),
        custom_comment: null,
      });
      return { ...image_info, file_name: image_file_name };
    } catch (e) {
      removeFIle(addDto.file_path + addDto.file_name);
      throw new BadRequestException(e);
    }
  }

  async save(
    addDto: AddToStorageDto,
    resource = ResourceEnum.admin,
    server_name?: string,
  ): Promise<StorageEntity[]> {
    const data_storage: StorageEntity[] = [];
    for (const file of addDto.file_name) {
      const author = {
        resource: resource,
        user_id: addDto.author.id,
        ...(server_name && { server_name: server_name }), // Conditionally add server_name if it's not empty
      };

      const elem = await this.storageRepository.create({
        ...addDto,
        file_name: file,
        author: author,
        created_at: new Date(),
      });
      data_storage.push(elem);
    }
    return data_storage;
  }

  async check_file(body_data: RabitMQStorage) {
    return await this.storageRepository.getExistFile(body_data);
  }
}
