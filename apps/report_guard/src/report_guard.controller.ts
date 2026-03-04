import {
  CurrentUser,
  JwtGuard,
  MicroApp,
  UserEntity,
  UserExistGuard,
} from '@app/common';
import { PaginationDto } from '@app/common/contracts/pagination';
import {
  Body,
  Controller,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
  Delete,
} from '@nestjs/common';
import { CreateTicketDto } from './dto/create-ticket.dto';
import { FindTicketsDto } from './dto/find-tickets.dto';
import { ReportGuardService } from './report_guard.service';
import { UpdateTicketDto } from './dto/update-ticket.dto';
import { DeleteTicketsDto } from './dto/delete-ticket.dto';
import { TicketLimit } from './guards/ticket-block.guard';
import { BugReportTicketDto } from './dto/bug-report-ticket.dto';
import { validateAndRewriteEnum } from '@app/common/utils/enum-validation.utils';
import { Permission } from '@app/common/guards/permission.guard';
import { ACCESS } from '@app/common/constants/applications-names.const';

@Controller('report-guard')
export class ReportGuardController {
  constructor(private readonly reportGuardService: ReportGuardService) {}

  @UseGuards(JwtGuard, UserExistGuard, TicketLimit)
  @Post('manual')
  async create_manual(
    @Body() createTicketDto: CreateTicketDto,
    @CurrentUser() user: UserEntity,
  ) {
    const allowedApps: Record<string, MicroApp> = {
      competitive: MicroApp.competitive,
      profile: MicroApp.profile,
      casual_servers: MicroApp.casual_servers,
    };

    createTicketDto.author = user;
    createTicketDto.app = validateAndRewriteEnum(
      createTicketDto.app,
      allowedApps,
      MicroApp.profile,
    );
    return await this.reportGuardService.create_manual(createTicketDto);
  }

  @UseGuards(JwtGuard)
  @Post('bug-report')
  async create_bug_report(
    @Body() bugReportTicketDto: BugReportTicketDto,
    @CurrentUser() user: UserEntity,
  ) {
    bugReportTicketDto.author = user;
    return await this.reportGuardService.create_bug_report(bugReportTicketDto);
  }

  @UseGuards(JwtGuard, Permission.options('report_guard', ACCESS.post))
  @Post('admin')
  async get_all_tickets(
    @Query() query: PaginationDto,
    @Body() findTicketDto: Partial<FindTicketsDto>,
  ) {
    return await this.reportGuardService.find_all(query, findTicketDto);
  }

  @UseGuards(
    JwtGuard,
    UserExistGuard,
    Permission.options('report_guard', ACCESS.update),
  )
  @Patch('admin/:id')
  async update_tickets(
    @Param('id') id: string,
    @Body() updateTicketDto: UpdateTicketDto,
  ) {
    return await this.reportGuardService.update_ticket(+id, updateTicketDto);
  }

  @UseGuards(JwtGuard, Permission.options('report_guard', ACCESS.delete))
  @Delete('admin')
  async delete_tickets(@Body() deleteTicketDto: DeleteTicketsDto) {
    return await this.reportGuardService.delete_tickets(deleteTicketDto);
  }
}
