import { removeFIle } from '@app/common/utils/upload.utils';
import { Injectable } from '@nestjs/common';
import { AddToStorageDto } from '../dto/add-to-storage.dto';
import {
  AdminStoragePagination,
  AdminTagsPagination,
} from '../dto/storage-pagination.dto';
import { UpdateInStorageDto } from '../dto/update-in-storage.dto';
import { StorageEntity } from '../entities/storage.entity';
import { ResourceEnum } from '../interfaces/author.interface';
import { StorageService } from '../storage.service';

@Injectable()
export class StorageAdminService extends StorageService {
  async uploadAdmin(addDto: AddToStorageDto): Promise<StorageEntity[]> {
    if (
      addDto.resource &&
      Object.values(ResourceEnum).includes(addDto.resource)
    ) {
      return await this.save(addDto, addDto.resource, addDto.server_name);
    }
    return await this.save(addDto);
  }

  async getStorage(query: AdminStoragePagination) {
    return await this.storageRepository.findAllAmdin(query);
  }

  async getTags(query: AdminTagsPagination) {
    const tagsResult = await this.storageRepository.getRawTags(query);
    const tags: string[] = tagsResult.map((tagObject: any) => tagObject.tag);
    return tags;
  }

  async updateAdmin(
    id: number,
    updateDto: UpdateInStorageDto,
  ): Promise<StorageEntity> {
    return await this.storageRepository.update(
      { id: id },
      {
        ...updateDto,
        author: {
          resource: updateDto.resource
            ? updateDto.resource
            : ResourceEnum.admin,
          server_name: updateDto.server_name,
          user_id: updateDto.author.id,
        },
      },
    );
  }

  async remove(id: number) {
    const remove_object = await this.storageRepository.findOne({ id });
    removeFIle(remove_object.file_path + remove_object.file_name);
    return await this.storageRepository.remove({ id: id });
  }
}
