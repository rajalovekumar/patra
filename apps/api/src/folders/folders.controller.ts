import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { FoldersService } from './folders.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser, JwtPayload } from '../common/decorators/current-user.decorator';

@ApiTags('Folders')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('folders')
export class FoldersController {
  constructor(private readonly foldersService: FoldersService) {}

  @Get()
  @ApiOperation({ summary: 'List folders' })
  findAll(@CurrentUser() user: JwtPayload, @Query('accountId') accountId?: string) {
    return this.foldersService.findAll(user.sub, accountId);
  }

  @Post()
  @ApiOperation({ summary: 'Create custom folder' })
  create(
    @CurrentUser() user: JwtPayload,
    @Body() body: { accountId: string; name: string; parentId?: string },
  ) {
    return this.foldersService.create(user.sub, body.accountId, body.name, body.parentId);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update folder' })
  update(
    @CurrentUser() user: JwtPayload,
    @Param('id') id: string,
    @Body() body: { name?: string; isPinned?: boolean },
  ) {
    return this.foldersService.update(user.sub, id, body);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete custom folder' })
  delete(@CurrentUser() user: JwtPayload, @Param('id') id: string) {
    return this.foldersService.delete(user.sub, id);
  }
}
