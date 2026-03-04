import { InjectQueue } from '@nestjs/bull';
import { BadRequestException, Injectable } from '@nestjs/common';
import { Queue } from 'bull';
import { RatingRepository } from '../repository/rating.repository';
import { UpdateIntegrity } from '../dto/calculate.dto';
import { RatingEntity } from '@app/common/models/rating.entity';
import { IntegrityJob } from '../interfaces/integtiry-queue.interface';

@Injectable()
export class IntegrityService {
  constructor(
    @InjectQueue('integrity-update') private readonly integrityQueue: Queue,
    private readonly ratingRepository: RatingRepository,
  ) {}

  calculateIntegrity(data: IntegrityJob) {
    data.ratingEntities.forEach((ratingEntity) => {
      const integrityData = data.addIntegrityData.find(
        (data) => data.user === ratingEntity.user.id,
      );

      if (integrityData) {
        ratingEntity.integrity += integrityData.addIntegrity;

        if (ratingEntity.integrity < 0) {
          ratingEntity.integrity = 0;
        }
      }
    });
    if (data.ratingEntities.length > 0) {
      console.log(
        `Event emitted for updating integrity with ${data.ratingEntities.length} entries`,
      );
    } else {
      console.log('No integrity updates to emit');
    }
    return data.ratingEntities;
  }

  async update_integrity(integrityToUpdate: RatingEntity[]) {
    return await this.ratingRepository.saveUsersRatings(integrityToUpdate);
  }

  //Only_dev mode - delete for production
  async regenerate_integrity() {
    try {
      const rating_rows = await this.ratingRepository.repository.find();
      for (const row of rating_rows) {
        if (!row.integrity) {
          row.integrity = 100;
        }
        await this.update_integrity(rating_rows);
      }
      return {
        status: true,
        message:
          'All users with null integrity have been successfully updated.',
      };
    } catch (error) {
      throw new BadRequestException(
        'Failed to update users with null integrity.',
      );
    }
  }

  async editIntegrity(updateIntegrity: UpdateIntegrity[]) {
    const usersToUpdate = await this.ratingRepository.findUsersWithRatingByIds(
      updateIntegrity.map((item) => item.user),
    );
    return await this.integrityQueue.add(
      {
        ratingEntities: usersToUpdate,
        addIntegrityData: updateIntegrity,
      },
      {
        removeOnComplete: true,
      },
    );
  }
}
