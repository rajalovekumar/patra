# MailSphere AI – Design System

## Design Philosophy

MailSphere AI follows a **premium, glassmorphic** design language inspired by Superhuman and Linear. The interface prioritizes speed, clarity, and keyboard-first interaction.

## Color Palette

### Light Mode

| Token | Value | Usage |
|-------|-------|-------|
| `--background` | `#fafafa` | Page background |
| `--foreground` | `#0a0a0a` | Primary text |
| `--card` | `rgba(255, 255, 255, 0.7)` | Glass card surfaces |
| `--card-border` | `rgba(0, 0, 0, 0.06)` | Card borders |
| `--primary` | `#6366f1` | Primary actions (Indigo) |
| `--primary-foreground` | `#ffffff` | Text on primary |
| `--secondary` | `#f1f5f9` | Secondary surfaces |
| `--muted` | `#f1f5f9` | Muted backgrounds |
| `--muted-foreground` | `#64748b` | Secondary text |
| `--accent` | `#8b5cf6` | Accent highlights (Violet) |
| `--destructive` | `#ef4444` | Delete, error states |
| `--success` | `#22c55e` | Success states |
| `--warning` | `#f59e0b` | Warning states |
| `--border` | `rgba(0, 0, 0, 0.08)` | Borders |
| `--ring` | `#6366f1` | Focus rings |

### Dark Mode

| Token | Value | Usage |
|-------|-------|-------|
| `--background` | `#09090b` | Page background |
| `--foreground` | `#fafafa` | Primary text |
| `--card` | `rgba(24, 24, 27, 0.7)` | Glass card surfaces |
| `--card-border` | `rgba(255, 255, 255, 0.08)` | Card borders |
| `--primary` | `#818cf8` | Primary actions |
| `--secondary` | `#27272a` | Secondary surfaces |
| `--muted` | `#27272a` | Muted backgrounds |
| `--muted-foreground` | `#a1a1aa` | Secondary text |

## Typography

| Element | Font | Size | Weight |
|---------|------|------|--------|
| Display | Inter | 32px | 700 |
| H1 | Inter | 24px | 600 |
| H2 | Inter | 20px | 600 |
| H3 | Inter | 16px | 600 |
| Body | Inter | 14px | 400 |
| Small | Inter | 12px | 400 |
| Mono | JetBrains Mono | 13px | 400 |

## Spacing Scale

4px base unit: `4, 8, 12, 16, 20, 24, 32, 40, 48, 64`

## Border Radius

| Token | Value | Usage |
|-------|-------|-------|
| `--radius-sm` | `6px` | Buttons, inputs |
| `--radius-md` | `10px` | Cards, modals |
| `--radius-lg` | `16px` | Panels, drawers |
| `--radius-xl` | `24px` | Large containers |
| `--radius-full` | `9999px` | Avatars, pills |

## Glassmorphism

```css
.glass {
  background: var(--card);
  backdrop-filter: blur(16px) saturate(180%);
  border: 1px solid var(--card-border);
  border-radius: var(--radius-md);
}
```

## Shadows

| Level | Value |
|-------|-------|
| `sm` | `0 1px 2px rgba(0,0,0,0.05)` |
| `md` | `0 4px 12px rgba(0,0,0,0.08)` |
| `lg` | `0 8px 24px rgba(0,0,0,0.12)` |
| `xl` | `0 16px 48px rgba(0,0,0,0.16)` |

## Animation

| Animation | Duration | Easing |
|-----------|----------|--------|
| Micro-interaction | 150ms | `cubic-bezier(0.4, 0, 0.2, 1)` |
| Panel slide | 250ms | `cubic-bezier(0.4, 0, 0.2, 1)` |
| Modal | 300ms | `cubic-bezier(0.16, 1, 0.3, 1)` |
| Page transition | 200ms | `cubic-bezier(0.4, 0, 0.2, 1)` |

## Component Library

Built on **ShadCN UI** with custom theming:

- Button (primary, secondary, ghost, destructive, outline)
- Input, Textarea, Select, Checkbox, Switch
- Dialog, Sheet, Popover, Dropdown Menu
- Avatar, Badge, Tooltip
- Command (⌘K palette)
- Toast notifications
- Data Table with virtual scrolling
- Calendar picker
- Tabs, Accordion

## Accessibility

- WCAG 2.1 AA compliance
- Minimum contrast ratio 4.5:1 for text
- Focus visible indicators on all interactive elements
- Keyboard navigation for all features
- Screen reader labels on icon-only buttons
- `prefers-reduced-motion` respected
- Skip navigation links

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `⌘K` | Command palette |
| `C` | Compose new email |
| `R` | Reply |
| `A` | Reply all |
| `F` | Forward |
| `E` | Archive |
| `#` | Delete |
| `S` | Star/unstar |
| `U` | Mark unread |
| `J` / `K` | Next/previous thread |
| `Enter` | Open thread |
| `Esc` | Close panel / go back |
| `⌘Enter` | Send email |
| `⌘ShiftF` | Search |
| `G then I` | Go to inbox |
| `G then S` | Go to sent |
| `G then D` | Go to drafts |

## Responsive Breakpoints

| Breakpoint | Width | Layout |
|------------|-------|--------|
| `sm` | 640px | Mobile single column |
| `md` | 768px | Tablet: sidebar + content |
| `lg` | 1024px | Desktop: sidebar + list + detail |
| `xl` | 1280px | Wide: sidebar + list + detail + panel |
| `2xl` | 1536px | Ultra-wide: all panels visible |
