import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ThreadsService } from './threads.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser, JwtPayload } from '../common/decorators/current-user.decorator';

@ApiTags('Threads')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('threads')
export class ThreadsController {
  constructor(private readonly threadsService: ThreadsService) {}

  @Get()
  @ApiOperation({ summary: 'List email threads' })
  findAll(
    @CurrentUser() user: JwtPayload,
    @Query('folderId') folderId?: string,
    @Query('labelId') labelId?: string,
    @Query('isUnread') isUnread?: string,
    @Query('isStarred') isStarred?: string,
    @Query('search') search?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('sortField') sortField?: string,
    @Query('sortOrder') sortOrder?: 'asc' | 'desc',
  ) {
    return this.threadsService.findAll(
      user.sub,
      {
        folderId,
        labelId,
        isUnread: isUnread === 'true',
        isStarred: isStarred === 'true',
        search,
      },
      page ? parseInt(page, 10) : 1,
      limit ? parseInt(limit, 10) : 25,
      sortField || 'lastMessageAt',
      sortOrder || 'desc',
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get thread by ID' })
  findOne(@CurrentUser() user: JwtPayload, @Param('id') id: string) {
    return this.threadsService.findOne(user.sub, id);
  }

  @Post(':id/archive')
  @ApiOperation({ summary: 'Archive thread' })
  archive(@CurrentUser() user: JwtPayload, @Param('id') id: string) {
    return this.threadsService.archive(user.sub, id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete thread' })
  delete(@CurrentUser() user: JwtPayload, @Param('id') id: string) {
    return this.threadsService.delete(user.sub, id);
  }

  @Post(':id/snooze')
  @ApiOperation({ summary: 'Snooze thread' })
  snooze(
    @CurrentUser() user: JwtPayload,
    @Param('id') id: string,
    @Body() body: { snoozeUntil: string },
  ) {
    return this.threadsService.snooze(user.sub, id, new Date(body.snoozeUntil));
  }

  @Patch(':id/move')
  @ApiOperation({ summary: 'Move thread to folder' })
  move(
    @CurrentUser() user: JwtPayload,
    @Param('id') id: string,
    @Body() body: { folderId: string },
  ) {
    return this.threadsService.move(user.sub, id, body.folderId);
  }

  @Patch(':id/star')
  @ApiOperation({ summary: 'Toggle star on thread' })
  toggleStar(@CurrentUser() user: JwtPayload, @Param('id') id: string) {
    return this.threadsService.toggleStar(user.sub, id);
  }
}
