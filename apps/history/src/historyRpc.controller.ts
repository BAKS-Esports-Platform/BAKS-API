import { Controller, UseFilters } from '@nestjs/common';
import { HistoryService } from './history.service';
import { EventPattern, MessagePattern, Payload } from '@nestjs/microservices';
import { History, HistoryRpc, RpcValidationFilter } from '@app/common';

@Controller()
export class HistoryRpcController {
  constructor(private readonly historyService: HistoryService) {}

  @UseFilters(new RpcValidationFilter())
  @MessagePattern(HistoryRpc.SAVE_HISTORY)
  async save_history(@Payload() data: History.CompetitiveResult) {
    return await this.historyService.save(data);
  }

  @UseFilters(new RpcValidationFilter())
  @EventPattern(HistoryRpc.UPDATE_RATING_HISTORY)
  async update_rating_history(@Payload() data: History.UpdateRating) {
    return await this.historyService.updateRating(data);
  }
}
