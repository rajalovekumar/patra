import { Injectable, NotFoundException } from '@nestjs/common';
import { prisma } from '@mailsphere/database';
import { createContactSchema } from '@mailsphere/shared';
import { buildPaginationMeta, normalizePagination } from '../common/utils/pagination.util';

@Injectable()
export class ContactsService {
  async findAll(userId: string, search?: string, tag?: string, page = 1, limit = 25) {
    const { skip, limit: take, page: p } = normalizePagination({ page, limit });
    const where: Record<string, unknown> = { userId };

    if (search) {
      where.OR = [
        { email: { contains: search, mode: 'insensitive' } },
        { firstName: { contains: search, mode: 'insensitive' } },
        { lastName: { contains: search, mode: 'insensitive' } },
        { company: { contains: search, mode: 'insensitive' } },
      ];
    }
    if (tag) {
      where.contactTags = { some: { tag } };
    }

    const [contacts, total] = await Promise.all([
      prisma.contact.findMany({
        where,
        skip,
        take,
        orderBy: { updatedAt: 'desc' },
        include: { contactTags: true, contactNotes: true },
      }),
      prisma.contact.count({ where }),
    ]);

    return {
      data: contacts.map((c) => this.formatContact(c)),
      meta: buildPaginationMeta(total, p, take),
    };
  }

  async findOne(userId: string, contactId: string) {
    const contact = await prisma.contact.findFirst({
      where: { id: contactId, userId },
      include: { contactTags: true, contactNotes: true },
    });
    if (!contact) throw new NotFoundException('Contact not found');
    return this.formatContact(contact);
  }

  async create(userId: string, input: Record<string, unknown>) {
    const parsed = createContactSchema.parse(input);
    const contact = await prisma.contact.create({
      data: {
        userId,
        email: parsed.email,
        firstName: parsed.firstName,
        lastName: parsed.lastName,
        displayName: [parsed.firstName, parsed.lastName].filter(Boolean).join(' ') || parsed.email,
        company: parsed.company,
        phone: parsed.phone,
        website: parsed.website,
        notes: parsed.notes,
        contactTags: parsed.tags
          ? { create: parsed.tags.map((tag) => ({ tag })) }
          : undefined,
      },
      include: { contactTags: true },
    });
    return this.formatContact(contact);
  }

  async update(userId: string, contactId: string, input: Record<string, unknown>) {
    await this.findOne(userId, contactId);
    const parsed = createContactSchema.parse(input);

    if (parsed.tags) {
      await prisma.contactTag.deleteMany({ where: { contactId } });
    }

    const contact = await prisma.contact.update({
      where: { id: contactId },
      data: {
        email: parsed.email,
        firstName: parsed.firstName,
        lastName: parsed.lastName,
        company: parsed.company,
        phone: parsed.phone,
        website: parsed.website,
        notes: parsed.notes,
        contactTags: parsed.tags
          ? { create: parsed.tags.map((tag) => ({ tag })) }
          : undefined,
      },
      include: { contactTags: true, contactNotes: true },
    });
    return this.formatContact(contact);
  }

  async delete(userId: string, contactId: string) {
    await this.findOne(userId, contactId);
    await prisma.contact.delete({ where: { id: contactId } });
    return { success: true };
  }

  private formatContact(contact: {
    id: string;
    email: string;
    firstName: string | null;
    lastName: string | null;
    displayName: string | null;
    company: string | null;
    phone: string | null;
    website: string | null;
    emailCount: number;
    lastEmailedAt: Date | null;
    contactTags: Array<{ tag: string }>;
    contactNotes?: Array<{ id: string; content: string; createdAt: Date }>;
  }) {
    return {
      ...contact,
      tags: contact.contactTags.map((t) => t.tag),
      notes: contact.contactNotes || [],
    };
  }
}
