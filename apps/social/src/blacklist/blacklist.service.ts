import {
  BadRequestException,
  HttpException,
  HttpStatus,
  Inject,
  Injectable,
} from '@nestjs/common';
import { BlacklistRepository } from '../repository/blacklist.repository';
import {
  BlacklistEntity,
  MicroservicesBootstrap,
  DataRequest,
  UserEntity,
} from '@app/common';
import { BlocklistDto } from './dto/blocklist.dto';
import { UserRepository } from '../repository/user.repository';
import { DataDto, PaginationDto } from '@app/common/contracts/pagination';
import { ClientProxy } from '@nestjs/microservices';
import { RemoveService } from '../friendlist/actions/remove.service';

@Injectable()
export class BlacklistService {
  constructor(
    @Inject(MicroservicesBootstrap.Names.COMMUNICATION_SERVICE)
    private readonly communicationService: ClientProxy,
    private readonly blacklistRepository: BlacklistRepository,
    private readonly userRepository: UserRepository,
    private readonly removeFriendlistService: RemoveService,
  ) {}

  async blockPerson(user: UserEntity, person: BlocklistDto) {
    if (user.id === person.user_id) {
      throw new BadRequestException("You can't block yourself.");
    }
    const _person = await this.userRepository.findOne(
      { id: person.user_id },
      {
        skipError: true,
      },
    );

    if (!_person) {
      throw new BadRequestException('User not found.');
    }

    const blacklist = new BlacklistEntity();
    blacklist.blocking_id = user;
    blacklist.blocked_id = _person;
    try {
      // Обернуть в транзакцию.
      await this.blacklistRepository.create(blacklist);
      delete _person.password;
      delete _person.confirmed_token;
      this.communicationService.emit('communication:ban', {
        user_id: user.id,
        person_id: _person.id,
      });
      await this.removeFriendlistService.deletePersonAfterBan(_person.id, user);
      return new DataRequest<UserEntity>({
        status: true,
        message: `User ${_person.nickname} add to blacklist.`,
        data: _person,
      });
    } catch (e) {
      throw new HttpException(e.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  async unblockPerson(user: UserEntity, id: number) {
    if (isNaN(id)) {
      throw new BadRequestException('Identity invalid.');
    }
    const checkSingle = await this.blacklistRepository.singleBlacklistCheck(
      user,
      { id: id },
    );

    if (!checkSingle) {
      throw new BadRequestException('User is not blocked.');
    }

    const blacklist =
      await this.blacklistRepository.findByBlokingIdAndBlockedId(user.id, id);

    await this.blacklistRepository.repository.remove(blacklist);
    this.communicationService.emit('communication:unban', {
      user_id: user.id,
      person_id: id,
    });
    return { status: true, message: 'User remove from blacklist.' };
  }

  async getBlacklist(
    page: PaginationDto,
    user: UserEntity,
  ): Promise<DataDto<UserEntity>> {
    return this.userRepository.findAllBlacklist(page, user);
  }

  async getBlacklistIds(user: UserEntity) {
    return await this.blacklistRepository.findBlacklistIds(user);
  }

  async getBlockedFrom(user: UserEntity) {
    return await this.blacklistRepository.findBlockedFrom(user);
  }
}
