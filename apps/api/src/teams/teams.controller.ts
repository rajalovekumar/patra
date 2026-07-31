import { Body, Controller, Delete, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { TeamsService } from './teams.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser, JwtPayload } from '../common/decorators/current-user.decorator';

@ApiTags('Teams')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('teams')
export class TeamsController {
  constructor(private readonly teamsService: TeamsService) {}

  @Get('shared-mailboxes')
  @ApiOperation({ summary: 'List shared mailboxes' })
  getSharedMailboxes(@CurrentUser() user: JwtPayload) {
    return this.teamsService.getSharedMailboxes(user.sub);
  }

  @Post('shared-mailboxes')
  @ApiOperation({ summary: 'Create shared mailbox' })
  createSharedMailbox(
    @CurrentUser() user: JwtPayload,
    @Body() body: { name: string; email: string; description?: string },
  ) {
    return this.teamsService.createSharedMailbox(user.sub, body);
  }

  @Post('shared-mailboxes/:id/members')
  @ApiOperation({ summary: 'Add member to shared mailbox' })
  addMember(
    @CurrentUser() user: JwtPayload,
    @Param('id') id: string,
    @Body() body: { userId: string; role: string },
  ) {
    return this.teamsService.addMember(user.sub, id, body.userId, body.role);
  }

  @Delete('shared-mailboxes/:id/members/:userId')
  @ApiOperation({ summary: 'Remove member from shared mailbox' })
  removeMember(
    @CurrentUser() user: JwtPayload,
    @Param('id') id: string,
    @Param('userId') memberUserId: string,
  ) {
    return this.teamsService.removeMember(user.sub, id, memberUserId);
  }

  @Get('delegations')
  @ApiOperation({ summary: 'List delegations' })
  getDelegations(@CurrentUser() user: JwtPayload) {
    return this.teamsService.getDelegations(user.sub);
  }

  @Post('delegations')
  @ApiOperation({ summary: 'Create delegation' })
  createDelegation(
    @CurrentUser() user: JwtPayload,
    @Body() body: { delegateId: string; permission: string; expiresAt?: string },
  ) {
    return this.teamsService.createDelegation(
      user.sub,
      body.delegateId,
      body.permission,
      body.expiresAt ? new Date(body.expiresAt) : undefined,
    );
  }
}
