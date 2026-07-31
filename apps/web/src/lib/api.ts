import type { ApiError, AuthTokens, PaginatedResponse } from "@mailsphere/shared";

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api/v1";

export type { ApiError, AuthTokens, PaginatedResponse };

export interface User {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  displayName?: string;
  avatarUrl?: string;
  theme?: "LIGHT" | "DARK" | "SYSTEM";
  locale?: string;
  timezone?: string;
  status?: string;
  createdAt?: string;
}

export interface Label {
  id: string;
  name: string;
  color: string;
  isSystem?: boolean;
}

export interface Folder {
  id: string;
  name: string;
  type: string;
  unreadCount: number;
  totalCount: number;
  isPinned?: boolean;
}

export interface EmailThread {
  id: string;
  subject: string;
  snippet: string;
  participants: string[];
  messageCount: number;
  unreadCount: number;
  hasAttachments: boolean;
  isStarred: boolean;
  isImportant: boolean;
  isPinned: boolean;
  labels: Label[];
  lastMessageAt: string;
  aiSummary?: string;
  aiCategory?: string;
  aiPriority?: "LOW" | "NORMAL" | "HIGH" | "URGENT";
}

export interface EmailAddress {
  address: string;
  name?: string;
}

export interface Attachment {
  id: string;
  filename: string;
  contentType: string;
  sizeBytes: number;
  disposition?: string;
  downloadUrl?: string;
}

export interface EmailMessage {
  id: string;
  threadId: string;
  direction: "INBOUND" | "OUTBOUND";
  status: string;
  from: EmailAddress;
  to: EmailAddress[];
  cc?: EmailAddress[];
  bcc?: EmailAddress[];
  subject: string;
  bodyHtml?: string;
  bodyText?: string;
  priority?: string;
  isRead: boolean;
  isStarred: boolean;
  hasAttachments: boolean;
  attachments?: Attachment[];
  labels?: Label[];
  scheduledAt?: string;
  sentAt?: string;
  receivedAt?: string;
}

export interface ThreadDetail extends EmailThread {
  messages: EmailMessage[];
}

export interface Contact {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  company?: string;
  phone?: string;
  tags?: string[];
  emailCount?: number;
  lastEmailedAt?: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  description?: string;
  location?: string;
  startAt: string;
  endAt: string;
  isAllDay?: boolean;
  status?: "CONFIRMED" | "TENTATIVE" | "CANCELLED";
  attendees?: { email: string; name?: string; responseStatus?: string }[];
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  status: "TODO" | "IN_PROGRESS" | "IN_REVIEW" | "BLOCKED" | "DONE" | "CANCELLED";
  priority?: "LOW" | "MEDIUM" | "HIGH" | "URGENT";
  dueDate?: string;
  assignee?: User;
}

export interface Notification {
  id: string;
  type: string;
  title: string;
  body?: string;
  isRead: boolean;
  createdAt: string;
  link?: string;
}

export interface SendEmailPayload {
  to: EmailAddress[];
  cc?: EmailAddress[];
  bcc?: EmailAddress[];
  subject: string;
  bodyHtml: string;
  priority?: string;
  attachmentIds?: string[];
  scheduledAt?: string;
  inReplyTo?: string;
}

export interface SendEmailResponse {
  messageId: string;
  undoToken?: string;
  undoExpiresAt?: string;
}

export interface SearchRequest {
  query: string;
  filters?: Record<string, unknown>;
  page?: number;
  limit?: number;
}

export interface AdminAnalytics {
  totalUsers?: number;
  activeUsers?: number;
  emailsSent?: number;
  emailsReceived?: number;
  aiRequests?: number;
  storageUsedBytes?: number;
}

const TOKEN_KEY = "mailsphere_access_token";
const REFRESH_KEY = "mailsphere_refresh_token";

export function getAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function getRefreshToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(REFRESH_KEY);
}

export function setTokens(tokens: AuthTokens): void {
  localStorage.setItem(TOKEN_KEY, tokens.accessToken);
  localStorage.setItem(REFRESH_KEY, tokens.refreshToken);
}

export function clearTokens(): void {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(REFRESH_KEY);
}

export class ApiClientError extends Error {
  constructor(
    public statusCode: number,
    message: string,
    public details?: unknown,
  ) {
    super(message);
    this.name = "ApiClientError";
  }
}

async function refreshAccessToken(): Promise<string | null> {
  const refreshToken = getRefreshToken();
  if (!refreshToken) return null;

  try {
    const res = await fetch(`${API_URL}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
    });
    if (!res.ok) return null;
    const tokens = (await res.json()) as AuthTokens;
    setTokens(tokens);
    return tokens.accessToken;
  } catch {
    return null;
  }
}

interface RequestOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  auth?: boolean;
}

export async function apiRequest<T>(
  path: string,
  options: RequestOptions = {},
): Promise<T> {
  const { body, auth = true, headers: customHeaders, ...rest } = options;

  const headers: Record<string, string> = {
    ...(customHeaders as Record<string, string>),
  };

  if (body !== undefined && !(body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
  }

  if (auth) {
    const token = getAccessToken();
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
  }

  let res = await fetch(`${API_URL}${path}`, {
    ...rest,
    headers,
    body: body instanceof FormData ? body : body !== undefined ? JSON.stringify(body) : undefined,
  });

  if (res.status === 401 && auth) {
    const newToken = await refreshAccessToken();
    if (newToken) {
      headers.Authorization = `Bearer ${newToken}`;
      res = await fetch(`${API_URL}${path}`, {
        ...rest,
        headers,
        body: body instanceof FormData ? body : body !== undefined ? JSON.stringify(body) : undefined,
      });
    }
  }

  if (res.status === 204) {
    return undefined as T;
  }

  const contentType = res.headers.get("content-type");
  const isJson = contentType?.includes("application/json");
  const data = isJson ? await res.json() : await res.text();

  if (!res.ok) {
    const err = data as ApiError;
    throw new ApiClientError(
      res.status,
      err?.message ?? `Request failed with status ${res.status}`,
      err?.details,
    );
  }

  return data as T;
}

export const api = {
  // Auth
  login: (email: string, password: string) =>
    apiRequest<AuthTokens>("/auth/login", {
      method: "POST",
      body: { email, password },
      auth: false,
    }),

  register: (data: { email: string; password: string; firstName: string; lastName: string }) =>
    apiRequest<AuthTokens>("/auth/register", {
      method: "POST",
      body: data,
      auth: false,
    }),

  logout: () => apiRequest<void>("/auth/logout", { method: "POST" }),

  passkeyLoginOptions: () =>
    apiRequest<Record<string, unknown>>("/auth/passkey/login/options", {
      method: "POST",
      auth: false,
    }),

  passkeyLoginVerify: (credential: unknown) =>
    apiRequest<AuthTokens>("/auth/passkey/login/verify", {
      method: "POST",
      body: { credential },
      auth: false,
    }),

  oauthUrl: (provider: "google" | "microsoft") => `${API_URL}/auth/oauth/${provider}`,

  // Users
  getMe: () => apiRequest<User>("/users/me"),

  updateMe: (data: Partial<User>) =>
    apiRequest<User>("/users/me", { method: "PATCH", body: data }),

  // Folders & Labels
  getFolders: () => apiRequest<Folder[]>("/folders"),

  getLabels: () => apiRequest<Label[]>("/labels").catch(() => [] as Label[]),

  // Threads
  getThreads: (params?: {
    folderId?: string;
    labelId?: string;
    isUnread?: boolean;
    isStarred?: boolean;
    page?: number;
    limit?: number;
    sort?: string;
    order?: "asc" | "desc";
  }) => {
    const search = new URLSearchParams();
    if (params) {
      Object.entries(params).forEach(([key, value]) => {
        if (value !== undefined) search.set(key, String(value));
      });
    }
    const qs = search.toString();
    return apiRequest<PaginatedResponse<EmailThread>>(`/threads${qs ? `?${qs}` : ""}`);
  },

  getThread: (threadId: string) => apiRequest<ThreadDetail>(`/threads/${threadId}`),

  archiveThread: (threadId: string) =>
    apiRequest<void>(`/threads/${threadId}/archive`, { method: "POST" }),

  snoozeThread: (threadId: string, snoozeUntil: string) =>
    apiRequest<void>(`/threads/${threadId}/snooze`, {
      method: "POST",
      body: { snoozeUntil },
    }),

  // Messages
  markMessageRead: (messageId: string) =>
    apiRequest<void>(`/messages/${messageId}/read`, { method: "POST" }),

  toggleMessageStar: (messageId: string) =>
    apiRequest<void>(`/messages/${messageId}/star`, { method: "POST" }),

  // Compose
  saveDraft: (data: Partial<SendEmailPayload> & { messageId?: string }) =>
    apiRequest<{ messageId: string }>("/compose/draft", { method: "POST", body: data }),

  sendEmail: (data: SendEmailPayload) =>
    apiRequest<SendEmailResponse>("/compose/send", { method: "POST", body: data }),

  undoSend: (undoToken: string) =>
    apiRequest<void>(`/compose/undo/${undoToken}`, { method: "POST" }),

  uploadAttachment: (file: File) => {
    const form = new FormData();
    form.append("file", file);
    return apiRequest<Attachment>("/attachments/upload", { method: "POST", body: form });
  },

  // Search
  search: (data: SearchRequest) =>
    apiRequest<PaginatedResponse<EmailThread> & { interpretedQuery?: Record<string, unknown> }>(
      "/search",
      { method: "POST", body: data },
    ),

  // Contacts
  getContacts: (params?: { search?: string; tag?: string; page?: number }) => {
    const search = new URLSearchParams();
    if (params?.search) search.set("search", params.search);
    if (params?.tag) search.set("tag", params.tag);
    if (params?.page) search.set("page", String(params.page));
    const qs = search.toString();
    return apiRequest<PaginatedResponse<Contact>>(`/contacts${qs ? `?${qs}` : ""}`);
  },

  createContact: (data: Partial<Contact>) =>
    apiRequest<Contact>("/contacts", { method: "POST", body: data }),

  // Calendar
  getEvents: (start: string, end: string) =>
    apiRequest<CalendarEvent[]>(
      `/calendar/events?start=${encodeURIComponent(start)}&end=${encodeURIComponent(end)}`,
    ),

  createEvent: (data: Partial<CalendarEvent>) =>
    apiRequest<CalendarEvent>("/calendar/events", { method: "POST", body: data }),

  // Tasks
  getTasks: (params?: { status?: string; assigneeId?: string }) => {
    const search = new URLSearchParams();
    if (params?.status) search.set("status", params.status);
    if (params?.assigneeId) search.set("assigneeId", params.assigneeId);
    const qs = search.toString();
    return apiRequest<Task[]>(`/tasks${qs ? `?${qs}` : ""}`);
  },

  createTask: (data: Partial<Task>) =>
    apiRequest<Task>("/tasks", { method: "POST", body: data }),

  updateTask: (taskId: string, data: Partial<Task>) =>
    apiRequest<Task>(`/tasks/${taskId}`, { method: "PATCH", body: data }),

  // Notifications
  getNotifications: (isRead?: boolean) => {
    const qs = isRead !== undefined ? `?isRead=${isRead}` : "";
    return apiRequest<Notification[]>(`/notifications${qs}`);
  },

  markAllNotificationsRead: () =>
    apiRequest<void>("/notifications/read-all", { method: "POST" }),

  // Settings
  getSignatures: () => apiRequest<{ id: string; name: string; bodyHtml: string; isDefault: boolean }[]>("/settings/signatures"),

  getVacationResponder: () =>
    apiRequest<{ enabled: boolean; subject?: string; bodyHtml?: string; startDate?: string; endDate?: string }>(
      "/settings/vacation-responder",
    ),

  updateVacationResponder: (data: Record<string, unknown>) =>
    apiRequest<void>("/settings/vacation-responder", { method: "PUT", body: data }),

  // Admin
  getAdminUsers: () => apiRequest<User[]>("/admin/users"),

  getAdminAnalytics: (period: "day" | "week" | "month" | "year" = "week") =>
    apiRequest<AdminAnalytics>(`/admin/analytics?period=${period}`),

  getAuditLogs: (page = 1) =>
    apiRequest<PaginatedResponse<{ id: string; action: string; userId: string; createdAt: string; metadata?: Record<string, unknown> }>>(
      `/admin/audit-logs?page=${page}`,
    ),

  getAiUsage: () =>
    apiRequest<{ totalRequests: number; totalTokens: number; byFeature: Record<string, number> }>(
      "/admin/ai-usage",
    ),
};

export { API_URL };
