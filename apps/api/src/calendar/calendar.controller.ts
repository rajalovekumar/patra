import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CalendarService } from './calendar.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser, JwtPayload } from '../common/decorators/current-user.decorator';

@ApiTags('Calendar')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('calendar')
export class CalendarController {
  constructor(private readonly calendarService: CalendarService) {}

  @Get('calendars')
  @ApiOperation({ summary: 'List calendars' })
  getCalendars(@CurrentUser() user: JwtPayload) {
    return this.calendarService.getCalendars(user.sub);
  }

  @Get('events')
  @ApiOperation({ summary: 'List calendar events in date range' })
  getEvents(
    @CurrentUser() user: JwtPayload,
    @Query('start') start: string,
    @Query('end') end: string,
  ) {
    return this.calendarService.getEvents(user.sub, new Date(start), new Date(end));
  }

  @Get('events/:id')
  @ApiOperation({ summary: 'Get event by ID' })
  getEvent(@CurrentUser() user: JwtPayload, @Param('id') id: string) {
    return this.calendarService.getEvent(user.sub, id);
  }

  @Post('events')
  @ApiOperation({ summary: 'Create calendar event' })
  createEvent(@CurrentUser() user: JwtPayload, @Body() body: Record<string, unknown>) {
    return this.calendarService.createEvent(user.sub, body);
  }

  @Patch('events/:id')
  @ApiOperation({ summary: 'Update calendar event' })
  updateEvent(
    @CurrentUser() user: JwtPayload,
    @Param('id') id: string,
    @Body() body: Record<string, unknown>,
  ) {
    return this.calendarService.updateEvent(user.sub, id, body);
  }

  @Delete('events/:id')
  @ApiOperation({ summary: 'Delete calendar event' })
  deleteEvent(@CurrentUser() user: JwtPayload, @Param('id') id: string) {
    return this.calendarService.deleteEvent(user.sub, id);
  }
}
