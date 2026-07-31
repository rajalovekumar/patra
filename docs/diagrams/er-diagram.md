# MailSphere AI – Entity Relationship Diagram

## ER Diagram

```mermaid
erDiagram
    Organization ||--o{ User : employs
    Organization ||--o{ Domain : owns
    Organization ||--o{ Role : defines
    Organization ||--o{ SharedMailbox : has
    Organization ||--o{ MeetingRoom : has
    Organization ||--o{ AuditLog : tracks
    Organization ||--o{ ApiKey : issues

    User ||--o{ UserSession : has
    User ||--o{ RefreshToken : has
    User ||--o{ OAuthConnection : connects
    User ||--o{ PasskeyCredential : registers
    User ||--o{ TwoFactorSecret : enables
    User ||--o{ EmailAccount : owns
    User ||--o{ Label : creates
    User ||--o{ Contact : manages
    User ||--o{ Calendar : has
    User ||--o{ Task : creates
    User ||--o{ Rule : defines
    User ||--o{ Signature : has
    User ||--o{ Notification : receives
    User }o--o{ Role : assigned

    Role }o--o{ Permission : grants

    EmailAccount ||--o{ Folder : contains
    EmailAccount ||--o{ EmailThread : has
    EmailAccount ||--o{ EmailAlias : has

    EmailThread ||--o{ EmailMessage : contains
    EmailThread ||--o{ SnoozedEmail : snoozed
    EmailThread ||--o{ InternalNote : noted
    EmailThread ||--o{ CollisionLock : locked
    EmailThread ||--o{ Task : generates

    EmailMessage ||--o{ EmailRecipient : has
    EmailMessage ||--o{ Attachment : has
    EmailMessage ||--o{ ReadReceipt : tracked
    EmailMessage }o--o{ Label : tagged
    EmailMessage }o--|| Folder : in

    Contact ||--o{ ContactTag : tagged
    Contact ||--o{ ContactNote : noted
    Contact ||--o{ CalendarAttendee : attends

    Calendar ||--o{ CalendarEvent : schedules
    CalendarEvent ||--o{ CalendarAttendee : invites
    CalendarEvent }o--o| MeetingRoom : books

    Task ||--o{ TaskComment : discussed
    User ||--o{ Task : assigned

    Rule ||--o{ RuleCondition : when
    Rule ||--o{ RuleAction : then

    SharedMailbox ||--o{ SharedMailboxMember : includes
    User ||--o{ SharedMailboxMember : member

    User ||--o{ Delegation : grants
    User ||--o{ Delegation : receives

    Organization {
        string id PK
        string name
        string slug UK
        bigint storageQuotaBytes
        int userQuota
    }

    User {
        string id PK
        string organizationId FK
        string email UK
        string passwordHash
        enum status
        enum authProvider
        enum theme
    }

    EmailAccount {
        string id PK
        string userId FK
        string email
        enum provider
        enum status
        enum syncStatus
    }

    EmailThread {
        string id PK
        string emailAccountId FK
        string subject
        int messageCount
        int unreadCount
        datetime lastMessageAt
    }

    EmailMessage {
        string id PK
        string threadId FK
        string folderId FK
        enum direction
        enum status
        string fromAddress
        string subject
        text bodyHtml
        boolean isRead
        datetime receivedAt
    }

    Attachment {
        string id PK
        string messageId FK
        string filename
        string storageKey
        int sizeBytes
    }

    Contact {
        string id PK
        string userId FK
        string email
        string company
        json socialProfiles
    }

    CalendarEvent {
        string id PK
        string calendarId FK
        string title
        datetime startAt
        datetime endAt
        enum status
    }

    Task {
        string id PK
        string creatorId FK
        string assigneeId FK
        string threadId FK
        enum status
        enum priority
        datetime dueDate
    }

    Rule {
        string id PK
        string userId FK
        string name
        enum trigger
        boolean isEnabled
    }

    AuditLog {
        string id PK
        string organizationId FK
        string userId FK
        enum action
        string resource
        datetime createdAt
    }
```

## Table Count Summary

| Domain | Tables | Key Entities |
|--------|--------|-------------|
| Organization | 2 | Organization, Domain |
| Auth | 6 | User, Session, RefreshToken, OAuth, Passkey, 2FA |
| RBAC | 4 | Role, Permission, RolePermission, UserRole |
| Email | 12 | Account, Folder, Thread, Message, Recipient, Attachment, Label, Snooze, ReadReceipt, Alias, Queue, Template |
| Contacts | 3 | Contact, ContactTag, ContactNote |
| Calendar | 4 | Calendar, Event, Attendee, MeetingRoom |
| Tasks | 2 | Task, TaskComment |
| Rules | 3 | Rule, Condition, Action |
| Teams | 5 | SharedMailbox, Member, Delegation, InternalNote, CollisionLock |
| Notifications | 2 | Notification, Preference |
| Settings | 3 | Signature, BlockedSender, VacationResponder |
| AI & Admin | 3 | AiUsageLog, AuditLog, ApiKey |
| **Total** | **46** | |

## Indexing Strategy

| Table | Index | Purpose |
|-------|-------|---------|
| `email_messages` | `(thread_id)`, `(folder_id)`, `(received_at)`, `(is_read)` | Inbox queries |
| `email_threads` | `(email_account_id, last_message_at DESC)` | Thread list sorting |
| `email_messages` | `(from_address)` | Sender filtering |
| `contacts` | `(user_id, email)`, `(company)` | Contact lookup |
| `audit_logs` | `(organization_id, created_at)` | Admin audit queries |
| `ai_usage_logs` | `(user_id, created_at)` | Usage analytics |
| `notifications` | `(user_id, is_read, created_at)` | Unread notifications |

## Full schema

See `packages/database/prisma/schema.prisma` for the complete Prisma schema with all fields, relations, and constraints.
