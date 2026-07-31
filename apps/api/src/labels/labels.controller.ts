import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { LabelsService } from './labels.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser, JwtPayload } from '../common/decorators/current-user.decorator';

@ApiTags('Labels')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('labels')
export class LabelsController {
  constructor(private readonly labelsService: LabelsService) {}

  @Get()
  @ApiOperation({ summary: 'List labels' })
  findAll(@CurrentUser() user: JwtPayload) {
    return this.labelsService.findAll(user.sub);
  }

  @Post()
  @ApiOperation({ summary: 'Create label' })
  create(@CurrentUser() user: JwtPayload, @Body() body: { name: string; color: string }) {
    return this.labelsService.create(user.sub, body.name, body.color);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update label' })
  update(
    @CurrentUser() user: JwtPayload,
    @Param('id') id: string,
    @Body() body: { name?: string; color?: string },
  ) {
    return this.labelsService.update(user.sub, id, body);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete label' })
  delete(@CurrentUser() user: JwtPayload, @Param('id') id: string) {
    return this.labelsService.delete(user.sub, id);
  }

  @Post('messages/:messageId/:labelId')
  @ApiOperation({ summary: 'Apply label to message' })
  apply(
    @CurrentUser() user: JwtPayload,
    @Param('messageId') messageId: string,
    @Param('labelId') labelId: string,
  ) {
    return this.labelsService.applyToMessage(user.sub, messageId, labelId);
  }

  @Delete('messages/:messageId/:labelId')
  @ApiOperation({ summary: 'Remove label from message' })
  remove(
    @CurrentUser() user: JwtPayload,
    @Param('messageId') messageId: string,
    @Param('labelId') labelId: string,
  ) {
    return this.labelsService.removeFromMessage(user.sub, messageId, labelId);
  }
}
