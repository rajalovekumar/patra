import { Body, Controller, Delete, Get, Param, Patch, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { RulesService } from './rules.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser, JwtPayload } from '../common/decorators/current-user.decorator';

@ApiTags('Rules')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('rules')
export class RulesController {
  constructor(private readonly rulesService: RulesService) {}

  @Get()
  @ApiOperation({ summary: 'List email rules' })
  findAll(@CurrentUser() user: JwtPayload) {
    return this.rulesService.findAll(user.sub);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get rule by ID' })
  findOne(@CurrentUser() user: JwtPayload, @Param('id') id: string) {
    return this.rulesService.findOne(user.sub, id);
  }

  @Post()
  @ApiOperation({ summary: 'Create email rule' })
  create(@CurrentUser() user: JwtPayload, @Body() body: Record<string, unknown>) {
    return this.rulesService.create(user.sub, body);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update email rule' })
  update(
    @CurrentUser() user: JwtPayload,
    @Param('id') id: string,
    @Body() body: Record<string, unknown>,
  ) {
    return this.rulesService.update(user.sub, id, body);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete email rule' })
  delete(@CurrentUser() user: JwtPayload, @Param('id') id: string) {
    return this.rulesService.delete(user.sub, id);
  }

  @Patch(':id/toggle')
  @ApiOperation({ summary: 'Toggle rule enabled state' })
  toggle(@CurrentUser() user: JwtPayload, @Param('id') id: string) {
    return this.rulesService.toggle(user.sub, id);
  }
}
