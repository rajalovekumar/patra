# MailSphere AI – GraphQL Schema

GraphQL endpoint: `POST /api/graphql`

Authentication: Bearer JWT token in `Authorization` header.

## Schema

```graphql
# ─── Scalars ───────────────────────────────────────────────

scalar DateTime
scalar JSON
scalar Upload

# ─── Enums ─────────────────────────────────────────────────

enum Theme {
  LIGHT
  DARK
  SYSTEM
}

enum MessageDirection {
  INBOUND
  OUTBOUND
}

enum MessageStatus {
  DRAFT
  QUEUED
  SENDING
  SENT
  DELIVERED
  FAILED
  SCHEDULED
}

enum Priority {
  LOW
  NORMAL
  HIGH
  URGENT
}

enum FolderType {
  INBOX
  SENT
  DRAFTS
  SPAM
  TRASH
  ARCHIVE
  STARRED
  IMPORTANT
  SNOOZED
  CUSTOM
  SHARED
}

enum TaskStatus {
  TODO
  IN_PROGRESS
  IN_REVIEW
  BLOCKED
  DONE
  CANCELLED
}

enum TaskPriority {
  LOW
  MEDIUM
  HIGH
  URGENT
}

enum AiFeature {
  REPLY
  SUMMARY
  REWRITE
  TRANSLATE
  TONE
  GRAMMAR
  PRIORITY_DETECTION
  SPAM_DETECTION
  CATEGORIZATION
  AUTO_LABEL
  EMAIL_EXTRACTION
  MEETING_DETECTION
  TASK_EXTRACTION
  SMART_FOLLOW_UP
  REMINDER
  DRAFT_GENERATOR
  SIGNATURE_GENERATOR
  SEARCH_ASSISTANT
}

enum SortOrder {
  ASC
  DESC
}

enum ThreadSortField {
  LAST_MESSAGE_AT
  SUBJECT
  FROM_ADDRESS
}

# ─── Types ─────────────────────────────────────────────────

type User {
  id: ID!
  email: String!
  firstName: String!
  lastName: String!
  displayName: String
  avatarUrl: String
  theme: Theme!
  locale: String!
  timezone: String!
  emailAccounts: [EmailAccount!]!
  labels: [Label!]!
  signatures: [Signature!]!
  createdAt: DateTime!
}

type EmailAccount {
  id: ID!
  email: String!
  displayName: String
  provider: String!
  status: String!
  isPrimary: Boolean!
  folders: [Folder!]!
  lastSyncAt: DateTime
}

type Folder {
  id: ID!
  name: String!
  type: FolderType!
  unreadCount: Int!
  totalCount: Int!
  isPinned: Boolean!
  children: [Folder!]
}

type Label {
  id: ID!
  name: String!
  color: String!
  isSystem: Boolean!
}

type EmailThread {
  id: ID!
  subject: String!
  snippet: String
  participants: [String!]!
  messageCount: Int!
  unreadCount: Int!
  hasAttachments: Boolean!
  isStarred: Boolean!
  isImportant: Boolean!
  isPinned: Boolean!
  labels: [Label!]!
  messages: [EmailMessage!]!
  lastMessageAt: DateTime!
  aiSummary: String
  aiCategory: String
  aiPriority: Priority
}

type EmailMessage {
  id: ID!
  threadId: ID!
  direction: MessageDirection!
  status: MessageStatus!
  from: EmailAddress!
  to: [EmailAddress!]!
  cc: [EmailAddress!]!
  bcc: [EmailAddress!]!
  subject: String!
  bodyHtml: String
  bodyText: String
  priority: Priority!
  isRead: Boolean!
  isStarred: Boolean!
  isImportant: Boolean!
  hasAttachments: Boolean!
  attachments: [Attachment!]!
  labels: [Label!]!
  scheduledAt: DateTime
  sentAt: DateTime
  receivedAt: DateTime
}

type EmailAddress {
  address: String!
  name: String
}

type Attachment {
  id: ID!
  filename: String!
  contentType: String!
  sizeBytes: Int!
  downloadUrl: String
}

type Contact {
  id: ID!
  email: String!
  firstName: String
  lastName: String
  displayName: String
  company: String
  phone: String
  tags: [String!]!
  emailCount: Int!
  lastEmailedAt: DateTime
  notes: [ContactNote!]!
  timeline: [EmailMessage!]!
}

type ContactNote {
  id: ID!
  content: String!
  createdAt: DateTime!
}

type CalendarEvent {
  id: ID!
  title: String!
  description: String
  location: String
  startAt: DateTime!
  endAt: DateTime!
  isAllDay: Boolean!
  status: String!
  attendees: [EventAttendee!]!
  meetingUrl: String
}

type EventAttendee {
  email: String!
  name: String
  responseStatus: String!
  isOrganizer: Boolean!
}

type Task {
  id: ID!
  title: String!
  description: String
  status: TaskStatus!
  priority: TaskPriority!
  dueDate: DateTime
  assignee: User
  creator: User!
  comments: [TaskComment!]!
  thread: EmailThread
  tags: [String!]!
  createdAt: DateTime!
}

type TaskComment {
  id: ID!
  content: String!
  user: User!
  createdAt: DateTime!
}

type Notification {
  id: ID!
  type: String!
  title: String!
  body: String
  isRead: Boolean!
  data: JSON
  createdAt: DateTime!
}

type Signature {
  id: ID!
  name: String!
  content: String!
  isHtml: Boolean!
  isDefault: Boolean!
}

type Rule {
  id: ID!
  name: String!
  trigger: String!
  isEnabled: Boolean!
  conditions: [RuleCondition!]!
  actions: [RuleAction!]!
}

type RuleCondition {
  field: String!
  operator: String!
  value: String!
}

type RuleAction {
  type: String!
  params: JSON
}

type AiResponse {
  content: String!
  provider: String!
  model: String!
  tokensUsed: Int!
}

type SearchResult {
  threads: [EmailThread!]!
  total: Int!
  interpretedQuery: JSON
}

type PageInfo {
  page: Int!
  limit: Int!
  total: Int!
  totalPages: Int!
  hasNext: Boolean!
  hasPrev: Boolean!
}

type ThreadConnection {
  edges: [EmailThread!]!
  pageInfo: PageInfo!
}

type SendEmailResult {
  messageId: ID!
  undoToken: String
  undoExpiresAt: DateTime
}

# ─── Inputs ────────────────────────────────────────────────

input RegisterInput {
  email: String!
  password: String!
  firstName: String!
  lastName: String!
}

input LoginInput {
  email: String!
  password: String!
}

input UpdateUserInput {
  firstName: String
  lastName: String
  displayName: String
  theme: Theme
  locale: String
  timezone: String
}

input ThreadFilter {
  folderId: ID
  labelId: ID
  isUnread: Boolean
  isStarred: Boolean
  isImportant: Boolean
  search: String
}

input PaginationInput {
  page: Int = 1
  limit: Int = 25
}

input ThreadSort {
  field: ThreadSortField = LAST_MESSAGE_AT
  order: SortOrder = DESC
}

input ComposeEmailInput {
  to: [EmailAddressInput!]!
  cc: [EmailAddressInput!]
  bcc: [EmailAddressInput!]
  subject: String!
  bodyHtml: String!
  priority: Priority
  attachmentIds: [ID!]
  scheduledAt: DateTime
  inReplyTo: ID
}

input EmailAddressInput {
  address: String!
  name: String
}

input SearchInput {
  query: String!
  from: String
  to: String
  subject: String
  hasAttachment: Boolean
  isUnread: Boolean
  labelIds: [ID!]
  folderId: ID
  dateFrom: DateTime
  dateTo: DateTime
  page: Int = 1
  limit: Int = 25
}

input CreateContactInput {
  email: String!
  firstName: String
  lastName: String
  company: String
  phone: String
  tags: [String!]
}

input CreateTaskInput {
  title: String!
  description: String
  priority: TaskPriority
  dueDate: DateTime
  assigneeId: ID
  threadId: ID
  messageId: ID
  tags: [String!]
}

input CreateEventInput {
  title: String!
  description: String
  location: String
  startAt: DateTime!
  endAt: DateTime!
  isAllDay: Boolean
  attendeeEmails: [String!]
  reminderMinutes: [Int!]
}

input AiGenerateInput {
  feature: AiFeature!
  messageId: ID
  threadId: ID
  prompt: String
  tone: String
  language: String
  provider: String
}

input BatchMessageAction {
  messageIds: [ID!]!
  action: String!
  params: JSON
}

input CreateRuleInput {
  name: String!
  trigger: String!
  conditions: [RuleConditionInput!]!
  actions: [RuleActionInput!]!
}

input RuleConditionInput {
  field: String!
  operator: String!
  value: String!
}

input RuleActionInput {
  type: String!
  params: JSON
}

# ─── Queries ───────────────────────────────────────────────

type Query {
  me: User!

  emailAccounts: [EmailAccount!]!
  folders(accountId: ID): [Folder!]!
  labels: [Label!]!

  threads(
    filter: ThreadFilter
    pagination: PaginationInput
    sort: ThreadSort
  ): ThreadConnection!

  thread(id: ID!): EmailThread!
  message(id: ID!): EmailMessage!

  search(input: SearchInput!): SearchResult!

  contacts(search: String, tag: String, pagination: PaginationInput): [Contact!]!
  contact(id: ID!): Contact!

  calendarEvents(start: DateTime!, end: DateTime!): [CalendarEvent!]!
  event(id: ID!): CalendarEvent!

  tasks(status: TaskStatus, assigneeId: ID): [Task!]!
  task(id: ID!): Task!

  notifications(isRead: Boolean, pagination: PaginationInput): [Notification!]!
  unreadNotificationCount: Int!

  rules: [Rule!]!
  signatures: [Signature!]!

  sharedMailboxes: [SharedMailbox!]!
}

type SharedMailbox {
  id: ID!
  name: String!
  email: String!
  members: [SharedMailboxMember!]!
}

type SharedMailboxMember {
  user: User!
  role: String!
}

# ─── Mutations ─────────────────────────────────────────────

type Mutation {
  register(input: RegisterInput!): AuthPayload!
  login(input: LoginInput!): AuthPayload!
  logout: Boolean!
  refreshToken(token: String!): AuthPayload!

  updateMe(input: UpdateUserInput!): User!

  connectEmailAccount(input: ConnectEmailInput!): EmailAccount!
  syncEmailAccount(accountId: ID!): Boolean!

  markAsRead(messageId: ID!): EmailMessage!
  markAsUnread(messageId: ID!): EmailMessage!
  toggleStar(messageId: ID!): EmailMessage!
  batchMessageAction(input: BatchMessageAction!): Boolean!

  archiveThread(threadId: ID!): EmailThread!
  deleteThread(threadId: ID!): Boolean!
  snoozeThread(threadId: ID!, snoozeUntil: DateTime!): EmailThread!
  moveThread(threadId: ID!, folderId: ID!): EmailThread!
  applyLabel(messageId: ID!, labelId: ID!): EmailMessage!
  removeLabel(messageId: ID!, labelId: ID!): EmailMessage!

  saveDraft(input: ComposeEmailInput!, messageId: ID): EmailMessage!
  sendEmail(input: ComposeEmailInput!): SendEmailResult!
  undoSend(undoToken: String!): Boolean!

  uploadAttachment(file: Upload!): Attachment!

  createContact(input: CreateContactInput!): Contact!
  updateContact(id: ID!, input: CreateContactInput!): Contact!
  deleteContact(id: ID!): Boolean!

  createEvent(input: CreateEventInput!): CalendarEvent!
  updateEvent(id: ID!, input: CreateEventInput!): CalendarEvent!
  deleteEvent(id: ID!): Boolean!

  createTask(input: CreateTaskInput!): Task!
  updateTask(id: ID!, input: CreateTaskInput!): Task!
  updateTaskStatus(id: ID!, status: TaskStatus!): Task!
  createTaskFromEmail(messageId: ID!): Task!
  addTaskComment(taskId: ID!, content: String!): TaskComment!

  aiGenerate(input: AiGenerateInput!): AiResponse!
  aiSummarizeThread(threadId: ID!): String!

  createRule(input: CreateRuleInput!): Rule!
  updateRule(id: ID!, input: CreateRuleInput!): Rule!
  deleteRule(id: ID!): Boolean!
  toggleRule(id: ID!): Rule!

  markNotificationRead(id: ID!): Notification!
  markAllNotificationsRead: Boolean!

  createLabel(name: String!, color: String!): Label!
  deleteLabel(id: ID!): Boolean!

  createSignature(name: String!, content: String!, isHtml: Boolean): Signature!
  deleteSignature(id: ID!): Boolean!
}

input ConnectEmailInput {
  email: String!
  provider: String!
  imapHost: String
  smtpHost: String
  credentials: JSON
}

type AuthPayload {
  accessToken: String!
  refreshToken: String!
  expiresIn: Int!
  user: User!
}

# ─── Subscriptions ─────────────────────────────────────────

type Subscription {
  newEmail(accountId: ID): EmailMessage!
  threadUpdated(threadId: ID): EmailThread!
  notificationReceived: Notification!
  collisionWarning(threadId: ID!): CollisionWarning!
  syncStatusChanged(accountId: ID!): SyncStatusEvent!
}

type CollisionWarning {
  threadId: ID!
  userId: ID!
  userName: String!
  action: String!
}

type SyncStatusEvent {
  accountId: ID!
  status: String!
  lastSyncAt: DateTime
  error: String
}
```

## Resolver Mapping

| GraphQL Operation | NestJS Module | Service Method |
|-------------------|---------------|----------------|
| `Query.me` | `users` | `UsersService.getProfile()` |
| `Query.threads` | `threads` | `ThreadsService.findAll()` |
| `Query.search` | `search` | `SearchService.search()` |
| `Mutation.sendEmail` | `emails` | `SendService.send()` |
| `Mutation.aiGenerate` | `ai` | `AiService.generate()` |
| `Subscription.newEmail` | `websocket` | `EmailGateway.onNewEmail()` |

## Pagination

All list queries use cursor-based or offset pagination via `PaginationInput`. Default page size is 25, maximum is 100.

## Error Handling

GraphQL errors follow the standard format with extensions:

```json
{
  "errors": [{
    "message": "Thread not found",
    "extensions": {
      "code": "NOT_FOUND",
      "statusCode": 404
    }
  }]
}
```
