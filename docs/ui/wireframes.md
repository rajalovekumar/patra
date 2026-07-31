# MailSphere AI – UI Wireframes

## Layout Overview

The application uses a **three-panel layout** on desktop (sidebar + thread list + detail) that collapses to single-panel on mobile.

```
┌──────────────────────────────────────────────────────────────────────┐
│  Header: Logo | Search Bar | AI Assistant | Notifications | Avatar  │
├────────┬─────────────────┬───────────────────────────────────────────┤
│        │                 │                                           │
│ Side   │  Thread List    │  Email Detail / Compose / Other Views     │
│ bar    │                 │                                           │
│        │  ┌───────────┐  │  ┌─────────────────────────────────────┐  │
│ Inbox  │  │ Thread 1  │  │  │ From: John Doe <john@co.com>        │  │
│ Unread │  │ Thread 2  │  │  │ Subject: Q4 Budget Review           │  │
│ Starred│  │ Thread 3  │  │  │ Date: Jul 31, 2026 9:15 AM          │  │
│ Sent   │  │ ...       │  │  ├─────────────────────────────────────┤  │
│ Drafts │  │           │  │  │                                     │  │
│ Spam   │  │           │  │  │  Email body content (HTML rendered) │  │
│ Trash  │  │           │  │  │                                     │  │
│        │  │           │  │  │                                     │  │
│ ────── │  │           │  │  ├─────────────────────────────────────┤  │
│ Labels │  │           │  │  │ 📎 budget-q4.pdf (2.4 MB)          │  │
│ Work   │  │           │  │  ├─────────────────────────────────────┤  │
│ Personal│ │           │  │  │ [Reply] [Reply All] [Forward] [AI▾] │  │
│        │  └───────────┘  │  └─────────────────────────────────────┘  │
│        │                 │                                           │
├────────┴─────────────────┴───────────────────────────────────────────┤
│  Status Bar: Connected | Syncing... | 3 unread                        │
└──────────────────────────────────────────────────────────────────────┘
```

---

## 1. Login Page

```
┌──────────────────────────────────────────────────────┐
│                                                      │
│              ✉ MailSphere AI                         │
│         Enterprise Email, Reimagined                 │
│                                                      │
│    ┌──────────────────────────────────────────┐      │
│    │  🔵 Continue with Google                 │      │
│    ├──────────────────────────────────────────┤      │
│    │  🔷 Continue with Microsoft              │      │
│    ├──────────────────────────────────────────┤      │
│    │  🔑 Sign in with Passkey                 │      │
│    ├──────────────────────────────────────────┤      │
│    │          ── or ──                        │      │
│    ├──────────────────────────────────────────┤      │
│    │  Email    [________________________]     │      │
│    │  Password [________________________]     │      │
│    │                                          │      │
│    │  [        Sign In        ]               │      │
│    │                                          │      │
│    │  Forgot password? | Create account       │      │
│    └──────────────────────────────────────────┘      │
│                                                      │
│         Glass card on gradient background            │
└──────────────────────────────────────────────────────┘
```

**Components:** `LoginPage`, `OAuthButtons`, `PasskeyButton`, `LoginForm`

---

## 2. Inbox (Home Screen)

```
┌─ Sidebar ─────┐ ┌─ Thread List ──────────────┐ ┌─ Thread Detail ─────────────┐
│ [+ Compose]   │ │ 🔍 Filter threads...       │ │                             │
│               │ │                             │ │  Select a conversation      │
│ 📥 Inbox (12) │ │ ⭐ John Doe          9:15am │ │  or start a new one         │
│ 📬 Unread (5) │ │    Re: Q4 Budget Review    │ │                             │
│ ⭐ Starred    │ │    Thanks for sending...   │ │         ✉                   │
│ ❗ Important  │ │                             │ │                             │
│ 📤 Sent       │ │ 📎 Amazon            8:42am│ │                             │
│ 📝 Drafts (2) │ │    Your order has shipped  │ │                             │
│ 🚫 Spam       │ │    Track your package...   │ │                             │
│ 🗑 Trash      │ │                             │ │                             │
│ 📦 Archive    │ │ Siemens AG          Yesterday│                             │
│ 😴 Snoozed    │ │    Invoice #2024-0847      │ │                             │
│               │ │    Please find attached... │ │                             │
│ ── Labels ──  │ │                             │ │                             │
│ 🏷 Work       │ │ ...                         │ │                             │
│ 🏷 Personal   │ │                             │ │                             │
│ 🏷 Finance    │ │                             │ │                             │
│               │ │                             │ │                             │
│ ── Shared ──  │ │                             │ │                             │
│ 👥 Support    │ │                             │ │                             │
│ 👥 Sales      │ │                             │ │                             │
└───────────────┘ └─────────────────────────────┘ └─────────────────────────────┘
```

**Components:** `Sidebar`, `FolderList`, `LabelList`, `ThreadList`, `ThreadListItem`, `ThreadDetail`, `EmptyState`

**Interactions:**
- Click thread → open in detail panel
- Hover → show quick actions (archive, delete, star)
- Checkbox for bulk selection
- Virtual scrolling for 10,000+ threads
- Infinite scroll pagination

---

## 3. Email Thread View

```
┌─ Thread Detail ──────────────────────────────────────────────────────┐
│ ← Back    Q4 Budget Review                    ⭐ 🗑 📦 🏷 AI▾ ⋯     │
├──────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  ┌─ Message 1 ──────────────────────────────────────────────────┐    │
│  │ 👤 John Doe <john@company.com>          Jul 30, 2:15 PM      │    │
│  │ To: me, sarah@company.com                                     │    │
│  │                                                                │    │
│  │ Hi team,                                                       │    │
│  │                                                                │    │
│  │ Please review the attached Q4 budget proposal. We need to     │    │
│  │ finalize by Friday. Key changes:                               │    │
│  │ • Marketing budget increased 15%                               │    │
│  │ • Engineering headcount +3                                     │    │
│  │                                                                │    │
│  │ 📎 budget-q4-2026.pdf (2.4 MB)  📎 forecast.xlsx (890 KB)    │    │
│  └────────────────────────────────────────────────────────────────┘    │
│                                                                      │
│  ┌─ Message 2 (collapsed) ──────────────────────────────────────┐    │
│  │ 👤 You <me@mailsphere.ai>              Jul 30, 3:42 PM  ▾    │    │
│  │ Re: Q4 Budget Review — Thanks John, I'll review...           │    │
│  └────────────────────────────────────────────────────────────────┘    │
│                                                                      │
│  ┌─ AI Summary ─────────────────────────────────────────────────┐    │
│  │ 🤖 John shared Q4 budget with 15% marketing increase and     │    │
│  │    +3 engineering hires. Deadline: Friday.                    │    │
│  └────────────────────────────────────────────────────────────────┘    │
│                                                                      │
├──────────────────────────────────────────────────────────────────────┤
│  [↩ Reply]  [↩↩ Reply All]  [→ Forward]  [📋 Create Task]  [🤖 AI] │
└──────────────────────────────────────────────────────────────────────┘
```

**Components:** `ThreadHeader`, `MessageCard`, `MessageBody` (HTML renderer), `AttachmentList`, `AiSummaryCard`, `ThreadActions`, `ReadReceiptIndicator`

---

## 4. Composer

```
┌─ New Message ────────────────────────────────────────────────────────┐
│ From: me@mailsphere.ai ▾    Signature: Default ▾                     │
├──────────────────────────────────────────────────────────────────────┤
│ To:      [john@company.com                                    ] [+]  │
│ Cc:      [                                                   ]       │
│ Bcc:     [                                                   ]       │
│ Subject: [Re: Q4 Budget Review                                ]       │
├──────────────────────────────────────────────────────────────────────┤
│ B I U S │ H1 H2 │ • 1. │ 🔗 📷 📊 </> │ 😀 │ 🤖 AI ▾              │
├──────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  Hi John,                                                            │
│                                                                      │
│  Thank you for sharing the Q4 budget proposal. I've reviewed the    │
│  key changes and have a few questions about the engineering         │
│  headcount allocation.                                               │
│                                                                      │
│  ┌─ AI Suggestion ──────────────────────────────────────────────┐    │
│  │ 🤖 Suggested reply: "Thanks for the proposal. Could we      │    │
│  │    schedule a call to discuss the engineering hires?"  [Use] │    │
│  └──────────────────────────────────────────────────────────────┘    │
│                                                                      │
│  ── Signature ──                                                     │
│  Best regards,                                                       │
│  Alex Johnson | MailSphere AI                                        │
├──────────────────────────────────────────────────────────────────────┤
│ 📎 budget-response.pdf (1.2 MB) ✕    [📎 Attach] [Drop files here]  │
├──────────────────────────────────────────────────────────────────────┤
│ [🗑 Discard]  [💾 Save Draft]  [🕐 Schedule ▾]  [Send ⌘↵]           │
└──────────────────────────────────────────────────────────────────────┘
```

**Components:** `Composer`, `RichTextEditor`, `RecipientInput`, `AttachmentDropzone`, `AiSuggestionPanel`, `ScheduleSendPicker`, `SignatureSelector`

**Rich Text Editor Features:**
- TipTap-based editor
- Tables, code blocks with syntax highlighting
- Inline images, emoji picker
- @mentions with autocomplete
- Drag-and-drop attachments
- Auto-save draft every 30 seconds
- Spell check and grammar check integration

---

## 5. Search

```
┌─ Search ─────────────────────────────────────────────────────────────┐
│ 🔍 [Show invoices from Siemens this month                    ] [⌘↵]  │
├──────────────────────────────────────────────────────────────────────┤
│                                                                      │
│  🤖 Interpreted: from:siemens.com has:attachment category:invoice    │
│     date:2026-07-01..2026-07-31                                      │
│                                                                      │
│  Filters: [From ▾] [To ▾] [Has attachment ▾] [Date ▾] [Label ▾]     │
│                                                                      │
│  ── 3 results ──────────────────────────────────────────────────────   │
│                                                                      │
│  📎 Siemens AG — Invoice #2024-0847          Jul 28, 2026           │
│     Please find attached the invoice for Q3 services...              │
│                                                                      │
│  📎 Siemens AG — Invoice #2024-0791          Jul 15, 2026           │
│     Monthly service invoice enclosed...                              │
│                                                                      │
│  Siemens AG — RE: Quotation Request           Jul 10, 2026           │
│     Attached is our quotation for the requested equipment...         │
│                                                                      │
└──────────────────────────────────────────────────────────────────────┘
```

**Components:** `SearchBar`, `NaturalLanguageInput`, `SearchFilters`, `SearchResults`, `InterpretedQuery`

---

## 6. Contacts (CRM)

```
┌─ Contacts ───────────────────────────────────────────────────────────┐
│ [+ Add Contact]  [Import]     🔍 Search contacts...                │
├──────────┬───────────────────────────────────────────────────────────┤
│          │                                                           │
│ All (248)│  ┌─ John Doe ──────────────────────────────────────┐   │
│ ⭐ VIP(12)│  │ 👤 John Doe                                      │   │
│ 🏷 Work  │  │    VP Engineering @ Acme Corp                    │   │
│ 🏷 Finance│  │    john@acme.com | +1 555-0123                   │   │
│          │  │    🌐 acme.com | 💼 LinkedIn                      │   │
│ A        │  ├──────────────────────────────────────────────────┤   │
│ B        │  │ Tags: [Work] [VIP] [Engineering]                 │   │
│ C        │  ├──────────────────────────────────────────────────┤   │
│ D        │  │ 📧 Email Timeline                                │   │
│ ...      │  │ Jul 30 — Re: Q4 Budget Review                    │   │
│          │  │ Jul 15 — Meeting follow-up                       │   │
│          │  │ Jun 28 — Project kickoff                         │   │
│          │  ├──────────────────────────────────────────────────┤   │
│          │  │ 📝 Notes                                         │   │
│          │  │ "Key decision maker for engineering budget"      │   │
│          │  └──────────────────────────────────────────────────┘   │
└──────────┴───────────────────────────────────────────────────────────┘
```

---

## 7. Calendar

```
┌─ Calendar ───────────────────────────────────────────────────────────┐
│ ◀ July 2026 ▶    [Day] [Week] [Month]    [+ New Event]              │
├──────────────────────────────────────────────────────────────────────┤
│ Mon 28  │ Tue 29  │ Wed 30  │ Thu 31  │ Fri 1   │ Sat 2  │ Sun 3  │
├─────────┼─────────┼─────────┼─────────┼─────────┼────────┼────────┤
│         │ 9:00    │         │ 9:00    │         │        │        │
│         │ Standup │         │ Standup │         │        │        │
│         │         │         ├─────────┤         │        │        │
│         │ 14:00   │         │ 10:00   │         │        │        │
│         │ 1:1 w/  │         │ Q4 Budg │         │        │        │
│         │ Sarah   │         │ Review  │         │        │        │
│         │         │         ├─────────┤         │        │        │
│         │         │         │ 14:00   │         │        │        │
│         │         │         │ Client  │         │        │        │
│         │         │         │ Call    │         │        │        │
└─────────┴─────────┴─────────┴─────────┴─────────┴────────┴────────┘
```

---

## 8. Tasks (Kanban)

```
┌─ Tasks ──────────────────────────────────────────────────────────────┐
│ [+ New Task]  [Board] [List]     Filter: All ▾  Assignee: All ▾     │
├──────────────┬──────────────┬──────────────┬──────────────────────────┤
│  To Do (4)   │ In Progress  │ In Review    │ Done (12)                │
│              │ (2)          │ (1)          │                          │
│ ┌──────────┐ │ ┌──────────┐ │ ┌──────────┐ │ ┌──────────┐            │
│ │Review Q4 │ │ │Client    │ │ │Deploy    │ │ │Send news-│            │
│ │budget    │ │ │proposal  │ │ │staging   │ │ │letter    │            │
│ │🔴 High   │ │ │🟡 Medium │ │ │🟢 Low    │ │ │✅ Jul 28 │            │
│ │📅 Aug 2  │ │ │👤 Sarah  │ │ │👤 Alex   │ │ └──────────┘            │
│ │📧 from   │ │ └──────────┘ │ └──────────┘ │                          │
│ │  email   │ │              │              │                          │
│ └──────────┘ │              │              │                          │
└──────────────┴──────────────┴──────────────┴──────────────────────────┘
```

---

## 9. Settings

```
┌─ Settings ───────────────────────────────────────────────────────────┐
│                                                                      │
│  General    Accounts    Signatures    Rules    Filters    Security    │
│  ─────────────────────────────────────────────────────────────────   │
│                                                                      │
│  Theme          [🌙 Dark ▾]                                          │
│  Language       [English ▾]                                          │
│  Timezone       [UTC-5 Eastern ▾]                                    │
│  Keyboard       [Edit shortcuts]                                     │
│                                                                      │
│  ── Vacation Responder ──                                            │
│  [✓] Enable vacation responder                                       │
│  Subject: [Out of Office                                    ]        │
│  Body:    [I'm currently out of office until August 5...   ]        │
│  From: [Jul 31, 2026]  To: [Aug 5, 2026]                            │
│                                                                      │
│  ── Blocked Senders ──                                               │
│  spam@example.com  [Remove]                                          │
│  @marketing.net    [Remove]                                          │
│  [+ Add blocked sender]                                              │
│                                                                      │
└──────────────────────────────────────────────────────────────────────┘
```

---

## 10. Admin Panel

```
┌─ Admin Dashboard ────────────────────────────────────────────────────┐
│                                                                      │
│  Users    Roles    Domains    Storage    Logs    AI Usage    API    │
│  ─────────────────────────────────────────────────────────────────   │
│                                                                      │
│  ┌─────────────┐ ┌─────────────┐ ┌─────────────┐ ┌─────────────┐   │
│  │ 47 Users    │ │ 2.4 TB      │ │ 12.4K       │ │ $142.50     │   │
│  │ Active      │ │ Storage     │ │ Emails/day  │ │ AI Cost/mo  │   │
│  └─────────────┘ └─────────────┘ └─────────────┘ └─────────────┘   │
│                                                                      │
│  ── Recent Activity ──                                               │
│  Alex Johnson logged in              2 min ago                         │
│  New user invited: sarah@co.com      15 min ago                        │
│  Domain verified: mailsphere.ai      1 hour ago                      │
│  AI usage spike detected             3 hours ago                       │
│                                                                      │
│  ── Email Queue ──                                                   │
│  Pending: 3  |  Processing: 1  |  Failed: 0  |  Sent today: 847    │
│                                                                      │
└──────────────────────────────────────────────────────────────────────┘
```

---

## Mobile Layout (< 768px)

```
┌─────────────────────┐
│ ☰  MailSphere  🔍 🔔│
├─────────────────────┤
│ [+ Compose]         │
├─────────────────────┤
│ ⭐ John Doe    9:15a│
│ Re: Q4 Budget...    │
├─────────────────────┤
│ 📎 Amazon      8:42a│
│ Your order shipped  │
├─────────────────────┤
│ Siemens AG  Yesterday│
│ Invoice #2024-0847  │
├─────────────────────┤
│ ...                 │
├─────────────────────┤
│ 📥  ⭐  🔍  📅  ⚙  │
└─────────────────────┘
```

Bottom navigation: Inbox, Starred, Search, Calendar, Settings

## Page Route Map

| Route | Page Component | Description |
|-------|---------------|-------------|
| `/login` | `LoginPage` | Authentication |
| `/inbox` | `InboxPage` | Default inbox view |
| `/folder/[id]` | `FolderPage` | Custom folder view |
| `/thread/[id]` | `ThreadPage` | Thread detail (mobile full-screen) |
| `/compose` | `ComposePage` | New email composer |
| `/search` | `SearchPage` | Search results |
| `/contacts` | `ContactsPage` | CRM contacts |
| `/contacts/[id]` | `ContactDetailPage` | Contact detail |
| `/calendar` | `CalendarPage` | Calendar view |
| `/tasks` | `TasksPage` | Task kanban/list |
| `/settings` | `SettingsPage` | User settings |
| `/settings/[tab]` | `SettingsTabPage` | Settings sub-pages |
| `/admin` | `AdminPage` | Admin dashboard |
| `/admin/[section]` | `AdminSectionPage` | Admin sub-sections |
