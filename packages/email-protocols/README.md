# @mailsphere/email-protocols

Email protocol adapters for connecting to external mail providers.

## Adapters (Phase 2+)

| Adapter | Protocol | Description |
|---------|----------|-------------|
| `imap/` | IMAP | Generic IMAP mailbox sync |
| `smtp/` | SMTP | Outbound email delivery |
| `pop3/` | POP3 | POP3 mailbox sync |
| `gmail/` | Gmail API | Google Gmail sync via OAuth |
| `graph/` | Microsoft Graph | Outlook/365 sync via OAuth |

## Interface

All adapters implement a common `EmailProviderAdapter` interface:

```typescript
interface EmailProviderAdapter {
  connect(credentials: ProviderCredentials): Promise<void>;
  fetchMessages(since?: Date): Promise<RawEmail[]>;
  sendMessage(message: OutboundEmail): Promise<SendResult>;
  disconnect(): Promise<void>;
}
```
