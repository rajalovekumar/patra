import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ContactsService } from './contacts.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser, JwtPayload } from '../common/decorators/current-user.decorator';

@ApiTags('Contacts')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('contacts')
export class ContactsController {
  constructor(private readonly contactsService: ContactsService) {}

  @Get()
  @ApiOperation({ summary: 'List contacts' })
  findAll(
    @CurrentUser() user: JwtPayload,
    @Query('search') search?: string,
    @Query('tag') tag?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.contactsService.findAll(
      user.sub,
      search,
      tag,
      page ? parseInt(page, 10) : 1,
      limit ? parseInt(limit, 10) : 25,
    );
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get contact by ID' })
  findOne(@CurrentUser() user: JwtPayload, @Param('id') id: string) {
    return this.contactsService.findOne(user.sub, id);
  }

  @Post()
  @ApiOperation({ summary: 'Create contact' })
  create(@CurrentUser() user: JwtPayload, @Body() body: Record<string, unknown>) {
    return this.contactsService.create(user.sub, body);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update contact' })
  update(
    @CurrentUser() user: JwtPayload,
    @Param('id') id: string,
    @Body() body: Record<string, unknown>,
  ) {
    return this.contactsService.update(user.sub, id, body);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete contact' })
  delete(@CurrentUser() user: JwtPayload, @Param('id') id: string) {
    return this.contactsService.delete(user.sub, id);
  }
}
