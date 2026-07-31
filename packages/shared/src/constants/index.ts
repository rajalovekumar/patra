export const FOLDER_TYPES = [
  'INBOX', 'SENT', 'DRAFTS', 'SPAM', 'TRASH', 'ARCHIVE',
  'STARRED', 'IMPORTANT', 'SNOOZED', 'CUSTOM', 'SHARED',
] as const;

export const SYSTEM_FOLDERS = [
  { type: 'INBOX', name: 'Inbox' },
  { type: 'SENT', name: 'Sent' },
  { type: 'DRAFTS', name: 'Drafts' },
  { type: 'SPAM', name: 'Spam' },
  { type: 'TRASH', name: 'Trash' },
  { type: 'ARCHIVE', name: 'Archive' },
  { type: 'STARRED', name: 'Starred' },
  { type: 'IMPORTANT', name: 'Important' },
  { type: 'SNOOZED', name: 'Snoozed' },
] as const;

export const AI_FEATURES = [
  'REPLY', 'SUMMARY', 'REWRITE', 'TRANSLATE', 'TONE', 'GRAMMAR',
  'PRIORITY_DETECTION', 'SPAM_DETECTION', 'CATEGORIZATION', 'AUTO_LABEL',
  'EMAIL_EXTRACTION', 'MEETING_DETECTION', 'TASK_EXTRACTION',
  'SMART_FOLLOW_UP', 'REMINDER', 'DRAFT_GENERATOR', 'SIGNATURE_GENERATOR',
  'SEARCH_ASSISTANT',
] as const;

export const DEFAULT_PAGE_SIZE = 25;
export const MAX_PAGE_SIZE = 100;
export const UNDO_SEND_WINDOW_MS = 30_000;
