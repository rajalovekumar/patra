import { Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { SyncService } from './sync.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser, JwtPayload } from '../common/decorators/current-user.decorator';

@ApiTags('Sync')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('sync')
export class SyncController {
  constructor(private readonly syncService: SyncService) {}

  @Post('accounts/:accountId')
  @ApiOperation({ summary: 'Trigger email account sync' })
  triggerSync(@CurrentUser() user: JwtPayload, @Param('accountId') accountId: string) {
    return this.syncService.triggerSync(user.sub, accountId);
  }

  @Get('accounts/:accountId/status')
  @ApiOperation({ summary: 'Get sync status for account' })
  getStatus(@CurrentUser() user: JwtPayload, @Param('accountId') accountId: string) {
    return this.syncService.getSyncStatus(user.sub, accountId);
  }
}
