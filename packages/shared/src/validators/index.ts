import { z } from 'zod';

export const emailAddressSchema = z.object({
  address: z.string().email(),
  name: z.string().optional(),
});

export const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(128),
  firstName: z.string().min(1).max(100),
  lastName: z.string().min(1).max(100),
});

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1),
});

export const updateUserSchema = z.object({
  firstName: z.string().min(1).max(100).optional(),
  lastName: z.string().min(1).max(100).optional(),
  displayName: z.string().max(200).optional(),
  theme: z.enum(['LIGHT', 'DARK', 'SYSTEM']).optional(),
  locale: z.string().optional(),
  timezone: z.string().optional(),
});

export const composeEmailSchema = z.object({
  to: z.array(emailAddressSchema).min(1),
  cc: z.array(emailAddressSchema).optional(),
  bcc: z.array(emailAddressSchema).optional(),
  subject: z.string().min(1).max(998),
  bodyHtml: z.string(),
  bodyText: z.string().optional(),
  priority: z.enum(['LOW', 'NORMAL', 'HIGH', 'URGENT']).optional(),
  attachmentIds: z.array(z.string()).optional(),
  scheduledAt: z.string().datetime().optional(),
  inReplyTo: z.string().optional(),
  messageId: z.string().optional(),
});

export const searchSchema = z.object({
  query: z.string().min(1),
  from: z.string().optional(),
  to: z.string().optional(),
  subject: z.string().optional(),
  hasAttachment: z.boolean().optional(),
  isUnread: z.boolean().optional(),
  isStarred: z.boolean().optional(),
  labelIds: z.array(z.string()).optional(),
  folderId: z.string().optional(),
  dateFrom: z.string().optional(),
  dateTo: z.string().optional(),
  page: z.number().int().min(1).default(1),
  limit: z.number().int().min(1).max(100).default(25),
});

export const createContactSchema = z.object({
  email: z.string().email(),
  firstName: z.string().optional(),
  lastName: z.string().optional(),
  company: z.string().optional(),
  phone: z.string().optional(),
  website: z.string().optional(),
  tags: z.array(z.string()).optional(),
  notes: z.string().optional(),
});

export const createTaskSchema = z.object({
  title: z.string().min(1).max(500),
  description: z.string().optional(),
  priority: z.enum(['LOW', 'MEDIUM', 'HIGH', 'URGENT']).optional(),
  dueDate: z.string().datetime().optional(),
  assigneeId: z.string().optional(),
  threadId: z.string().optional(),
  messageId: z.string().optional(),
  tags: z.array(z.string()).optional(),
});

export const createEventSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional(),
  location: z.string().optional(),
  startAt: z.string().datetime(),
  endAt: z.string().datetime(),
  isAllDay: z.boolean().optional(),
  attendeeEmails: z.array(z.string().email()).optional(),
  reminderMinutes: z.array(z.number().int()).optional(),
});

export const createRuleSchema = z.object({
  name: z.string().min(1),
  trigger: z.enum(['ON_RECEIVE', 'ON_SEND', 'SCHEDULED']),
  conditions: z.array(z.object({
    field: z.string(),
    operator: z.string(),
    value: z.string(),
    groupIndex: z.number().optional(),
  })),
  actions: z.array(z.object({
    type: z.string(),
    params: z.record(z.unknown()).optional(),
    labelId: z.string().optional(),
    folderId: z.string().optional(),
  })),
});

export const aiGenerateSchema = z.object({
  feature: z.string(),
  messageId: z.string().optional(),
  threadId: z.string().optional(),
  prompt: z.string().optional(),
  options: z.object({
    tone: z.string().optional(),
    language: z.string().optional(),
    provider: z.enum(['OPENAI', 'ANTHROPIC', 'GOOGLE_GEMINI']).optional(),
  }).optional(),
});

export const connectEmailAccountSchema = z.object({
  email: z.string().email(),
  provider: z.enum(['IMAP', 'GMAIL_API', 'MICROSOFT_GRAPH']),
  displayName: z.string().optional(),
  imapHost: z.string().optional(),
  imapPort: z.number().optional(),
  smtpHost: z.string().optional(),
  smtpPort: z.number().optional(),
  credentials: z.record(z.string()).optional(),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type ComposeEmailInput = z.infer<typeof composeEmailSchema>;
export type SearchInput = z.infer<typeof searchSchema>;
export type CreateContactInput = z.infer<typeof createContactSchema>;
export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type CreateEventInput = z.infer<typeof createEventSchema>;
export type AiGenerateInput = z.infer<typeof aiGenerateSchema>;
