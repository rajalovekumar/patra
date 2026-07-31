# @mailsphere/shared

Shared TypeScript types, Zod validators, constants, and utility functions used across the monorepo.

## Contents (Phase 1+)

- `src/types/` — Shared interfaces (User, Email, Thread, etc.)
- `src/constants/` — App-wide constants (folder types, AI features, etc.)
- `src/validators/` — Zod schemas for API request/response validation
- `src/utils/` — Shared utility functions

## Usage

```typescript
import { CreateEmailSchema, FOLDER_TYPES } from '@mailsphere/shared';
```
