import { Injectable, NotFoundException } from '@nestjs/common';
import { prisma } from '@mailsphere/database';
import { createEventSchema } from '@mailsphere/shared';

@Injectable()
export class CalendarService {
  async getCalendars(userId: string) {
    return prisma.calendar.findMany({ where: { userId } });
  }

  async getEvents(userId: string, start: Date, end: Date) {
    const calendars = await prisma.calendar.findMany({
      where: { userId },
      select: { id: true },
    });
    const calendarIds = calendars.map((c) => c.id);

    return prisma.calendarEvent.findMany({
      where: {
        calendarId: { in: calendarIds },
        startAt: { lte: end },
        endAt: { gte: start },
      },
      include: { attendees: true },
      orderBy: { startAt: 'asc' },
    });
  }

  async getEvent(userId: string, eventId: string) {
    const event = await prisma.calendarEvent.findFirst({
      where: { id: eventId, calendar: { userId } },
      include: { attendees: true },
    });
    if (!event) throw new NotFoundException('Event not found');
    return event;
  }

  async createEvent(userId: string, input: Record<string, unknown>) {
    const parsed = createEventSchema.parse(input);
    let calendar = await prisma.calendar.findFirst({ where: { userId, isPrimary: true } });
    if (!calendar) {
      calendar = await prisma.calendar.create({
        data: { userId, name: 'My Calendar', isPrimary: true },
      });
    }

    return prisma.calendarEvent.create({
      data: {
        calendarId: calendar.id,
        title: parsed.title,
        description: parsed.description,
        location: parsed.location,
        startAt: new Date(parsed.startAt),
        endAt: new Date(parsed.endAt),
        isAllDay: parsed.isAllDay || false,
        reminderMinutes: parsed.reminderMinutes || [],
        attendees: parsed.attendeeEmails
          ? {
              create: parsed.attendeeEmails.map((email) => ({ email })),
            }
          : undefined,
      },
      include: { attendees: true },
    });
  }

  async updateEvent(userId: string, eventId: string, input: Record<string, unknown>) {
    await this.getEvent(userId, eventId);
    const parsed = createEventSchema.parse(input);

    if (parsed.attendeeEmails) {
      await prisma.calendarAttendee.deleteMany({ where: { eventId } });
    }

    return prisma.calendarEvent.update({
      where: { id: eventId },
      data: {
        title: parsed.title,
        description: parsed.description,
        location: parsed.location,
        startAt: new Date(parsed.startAt),
        endAt: new Date(parsed.endAt),
        isAllDay: parsed.isAllDay,
        reminderMinutes: parsed.reminderMinutes,
        attendees: parsed.attendeeEmails
          ? { create: parsed.attendeeEmails.map((email) => ({ email })) }
          : undefined,
      },
      include: { attendees: true },
    });
  }

  async deleteEvent(userId: string, eventId: string) {
    await this.getEvent(userId, eventId);
    await prisma.calendarEvent.delete({ where: { id: eventId } });
    return { success: true };
  }
}
