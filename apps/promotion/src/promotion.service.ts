import { BadRequestException, Injectable } from '@nestjs/common';
import { I18nContext, I18nService } from 'nestjs-i18n';
import { PromotionRpcService } from './@rpc/rpc.service';
import { PromotionDuplicateFields } from './contracts/find-unique.type';
import { PromotionCreateDto } from './dto/promotion-create.dto';
import { PromotionPaginationDto } from './dto/promotion-get.dto';
import { PromotionUpdateDto } from './dto/promotion-update.dto';
import { KeyStatus } from './entities/promotion.entities';
import { PromotionRepository } from './entities/promotion.repository';

@Injectable()
export class PromotionService {
  constructor(
    public readonly promotionRepository: PromotionRepository,
    private readonly rpcPromotionService: PromotionRpcService,
    private readonly i18nService: I18nService,
  ) {}

  async createPromotionObj(promotionDto: PromotionCreateDto) {
    await this.findDucblicate({ ...promotionDto });
    return await this.promotionRepository.create({
      ...promotionDto,
      edited_at: new Date(),
    });
  }

  async getAllPromotion(query: PromotionPaginationDto) {
    return await this.promotionRepository.findAll(query);
  }

  async getPromotionOne(id: number) {
    return await this.promotionRepository.findOne({ id: id });
  }

  async updatePromotion(id: number, updateDto: PromotionUpdateDto) {
    if (updateDto.file_name) {
      const get_exist: boolean =
        await this.rpcPromotionService.performMessageOperation(
          'storage',
          'check_file',
          { file_name: updateDto.file_name },
        );
      if (!get_exist) {
        throw new BadRequestException(
          this.i18nService.t('errors.LIB_ONE_NOT_FOUND', {
            lang: I18nContext.current().lang,
          }),
        );
      }
    }
    return await this.promotionRepository.update({ id: id }, updateDto);
  }

  async deletePromotionObj(id: number) {
    return await this.promotionRepository.remove({ id: id });
  }

  async findDucblicate(dto: PromotionDuplicateFields) {
    const existingRecord = await this.promotionRepository.findOne(
      {
        status: dto.status ?? KeyStatus.undef,
        lang: dto.lang ?? 'en',
        file_name: dto.file_name,
        route_path: dto.route_path,
      },
      {
        skipError: true,
      },
    );
    if (existingRecord) {
      throw new BadRequestException(
        this.i18nService.t('errors.DUBLICATE', {
          args: {
            object_tran: 'const.PROMOTION',
            dublicate: `id: ${existingRecord.id}`,
          },
          lang: I18nContext.current().lang,
        }),
      );
    }
  }
}
