# SENTINEL — Frontend Style Guide and UI Consistency Rules

> **Use this as the frontend source of truth for Claude Code.**
> The goal is consistent UI across all remaining SENTINEL pages.

---

## 1. Design Concept

SENTINEL has two visual layers:

| Layer | Surface | Feeling | Purpose |
|---|---|---|---|
| Layer 1 | Public/editorial pages | Serious newspaper/editorial | Build trust, explain mission, verify certificates |
| Layer 2 | Vault/security app | Dark, secure, minimal | Upload, encrypt, manage cases, verify evidence |

Do not mix these randomly.

```txt
Public side = trust and storytelling.
Vault side = safety and control.
```

---

## 2. Core Styling Rule

Use:

```txt
1px borders
clear spacing
strong typography
minimal shadows
consistent colors
```

Avoid:

```txt
random gradients
heavy shadows
mixed border radiuses
inconsistent loading states
random red/green usage
```

---

## 3. Color System

### Public/editorial colors

| Token | Hex | Use |
|---|---:|---|
| `paper` | `#EAE6DF` | Main public background |
| `paper-dark` | `#E0DBD0` | Hover/secondary paper |
| `canvas` | `#C4C0B6` | Outer page gutter |
| `ink` | `#1A1A1A` | Main text and borders |
| `ink-light` | `#555555` | Captions/metadata |
| `editorial` | `#B03A2E` | Category labels only |
| `white` | `#FFFFFF` | Inverted text |

Rules:

- Do not use pure black.
- Do not use `editorial` red for errors.
- Public pages should feel like printed ink on paper.

### Vault/security colors

| Token | Hex | Use |
|---|---:|---|
| `vault-bg` | `#0F1923` | Main app background |
| `vault-surface` | `#1A2633` | Cards/panels/forms |
| `vault-border` | `#2A3A4A` | Borders/dividers |
| `ice` | `#E8F1F8` | Main text on dark |
| `slate` | `#8BAFC7` | Muted text |
| `teal` | `#0D9488` | Main action/accent |
| `success` | `#10B981` | Verified/success |
| `error` | `#EF4444` | Error/panic only |
| `warning` | `#F59E0B` | Warning/pending |

Rules:

- Green = success.
- Red = danger/error/panic.
- Amber = warning.
- Teal = secure action.
- Panic red must not be reused for normal actions.

---

## 4. Tailwind Config

Use or merge this theme extension:

```js
export default {
  content: ['./index.html', './src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: { DEFAULT: '#EAE6DF', dark: '#E0DBD0' },
        canvas: '#C4C0B6',
        ink: { DEFAULT: '#1A1A1A', light: '#555555' },
        editorial: '#B03A2E',
        vault: {
          bg: '#0F1923',
          surface: '#1A2633',
          border: '#2A3A4A'
        },
        ice: '#E8F1F8',
        slate: '#8BAFC7',
        teal: '#0D9488',
        success: '#10B981',
        error: '#EF4444',
        warning: '#F59E0B'
      },
      fontFamily: {
        serif: ['Playfair Display', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['JetBrains Mono', 'Fira Code', 'monospace']
      },
      maxWidth: {
        site: '1440px',
        article: '68ch',
        vault: '960px'
      },
      gridTemplateColumns: {
        editorial: '240px 1fr 280px',
        article: '160px 1fr 280px',
        vault: '240px 1fr'
      },
      keyframes: {
        shake: {
          '0%, 100%': { transform: 'translateX(0)' },
          '20%': { transform: 'translateX(-6px)' },
          '40%': { transform: 'translateX(6px)' },
          '60%': { transform: 'translateX(-4px)' },
          '80%': { transform: 'translateX(4px)' }
        }
      },
      animation: {
        shake: 'shake 300ms ease-in-out'
      }
    }
  },
  plugins: []
};
```

---

## 5. Typography

Fonts:

| Font | Use |
|---|---|
| Playfair Display | Public/editorial headings |
| Inter | UI, body, vault text |
| JetBrains Mono | Hashes, signatures, certificate IDs |

Hash rule:

```txt
All SHA-256 hashes must use monospace.
Never render hashes in Inter or serif.
```

Hash format:

```js
export function formatHash(hash) {
  if (!hash) return '';
  return hash.match(/.{1,8}/g)?.join(' ') || hash;
}
```

---

## 6. Type Scale

### Public/editorial

| Element | Font | Size | Weight |
|---|---|---:|---:|
| Masthead | Serif | 64px | 700 |
| H1 | Serif | 40px | 600 |
| H2 | Serif | 28px | 500 |
| H3 | Serif | 20px | 500 |
| Body | Sans | 17px | 400 |
| Metadata | Sans | 12px | 500 |
| Caption | Sans | 11px | 400 |
| Section label | Sans | 11px | 700 |

### Vault/security

| Element | Font | Size | Weight |
|---|---|---:|---:|
| Page title | Sans | 32px | 700 |
| Section title | Sans | 20px | 600 |
| Body | Sans | 15px | 400 |
| Label | Sans | 12px | 500 |
| Button | Sans | 14px | 600 |
| Hash | Mono | 13px | 400 |
| Cert text | Mono | 12px | 400 |

---

## 7. Spacing

Use 8px grid:

| Tailwind | px | Use |
|---|---:|---|
| `p-2/gap-2` | 8px | Small gaps |
| `p-3/gap-3` | 12px | Compact UI |
| `p-4/gap-4` | 16px | Standard internal spacing |
| `p-6/gap-6` | 24px | Cards/panels |
| `p-8/gap-8` | 32px | Large panels |
| `p-12` | 48px | Sections |
| `p-16` | 64px | Hero/page sections |
| `p-24` | 96px | Large public hero |

Defaults:

```txt
Vault card: p-6 gap-4
Form group: p-4 gap-3
Modal: p-8 gap-4
Hash block: p-4
Page section: py-12 to py-16
```

---

## 8. Layout

Public:

```txt
Max width: 1440px
Article body: max 68ch
Desktop editorial grid: 240px / 1fr / 280px
```

Vault:

```txt
Desktop: 240px sidebar + main content
Mobile: single column, sidebar becomes bottom/collapsed nav
Main content padding: 32px desktop, 16px mobile
```

---

## 9. Borders and Radius

Public/editorial:

```txt
Content radius: 0px
Images radius: 0px
Borders: 1px solid ink
Shadows: none
```

Vault:

```txt
Cards: rounded-lg / 8px
Inputs: rounded-md / 6px
Hash blocks: rounded / 4px
Modals: rounded-xl / 12px
Borders: 1px solid vault-border
```

Avoid double borders. Use `divide-x` or `divide-y` on parent containers.

---

## 10. Buttons

### Public outline pill

```txt
border border-ink rounded-full px-4 py-2 text-sm bg-transparent text-ink
hover:bg-ink hover:text-paper
```

### Public ghost link

```txt
bg-transparent underline text-ink-light hover:text-ink
```

### Vault primary

```txt
bg-teal text-white rounded-md px-5 py-2.5 text-sm font-semibold hover:bg-teal/90
```

### Vault secondary

```txt
border border-vault-border text-ice rounded-md px-5 py-2.5 text-sm font-semibold bg-transparent hover:bg-vault-surface
```

### Panic button

```txt
bg-error text-white rounded-md px-5 py-2.5 text-sm font-bold tracking-wider
```

Use panic styling only for panic.

Normal delete/archive:

```txt
border border-vault-border text-error bg-transparent hover:bg-vault-surface
```

---

## 11. Forms

Input style:

```css
.vault-input {
  background: #1A2633;
  border: 1px solid #2A3A4A;
  border-radius: 6px;
  padding: 10px 14px;
  color: #E8F1F8;
  font-family: Inter, system-ui, sans-serif;
  font-size: 15px;
  width: 100%;
  transition: border-color 150ms ease, outline-color 150ms ease;
}

.vault-input:focus {
  border-color: #0D9488;
  outline: 2px solid rgba(13, 148, 136, 0.25);
}

.vault-input::placeholder {
  color: #8BAFC7;
  opacity: 0.7;
}
```

Labels:

```txt
uppercase
12px
font-medium
tracking-wider
color slate
```

---

## 12. Reusable Components Required

Create or standardize:

```txt
components/ui/Button.jsx
components/ui/Input.jsx
components/ui/Card.jsx
components/ui/Loader.jsx
components/ui/Badge.jsx
components/ui/Modal.jsx
components/ui/HashDisplay.jsx
components/ui/EmptyState.jsx
components/ui/ErrorState.jsx
components/layout/PublicLayout.jsx
components/layout/VaultLayout.jsx
components/vault/CryptoProgress.jsx
components/vault/EvidenceCard.jsx
components/vault/PanicButton.jsx
```

Do not duplicate styles page by page.

---

## 13. Loader System

Required loader variants:

```txt
GlobalLoader  = first app load
PageLoader    = full page data loading
InlineLoader  = small section loading
ButtonLoader  = button submit state
CryptoProgress = encryption/hash/upload flow
```

Avoid plain inconsistent text:

```jsx
<p>Loading...</p>
```

Use:

```jsx
<Loader variant="page" label="Loading dashboard" />
<Loader variant="button" />
```

---

## 14. Encryption Progress UI

States:

| State | Text | Visual |
|---|---|---|
| Idle | Drop files or click to upload | Dashed upload zone |
| Selected | Ready to encrypt | File name + size |
| Hashing | Creating fingerprint... | Hash icon pulse |
| Encrypting | Encrypting on your device... | Teal progress |
| Uploading | Uploading encrypted file... | Upload progress |
| Complete | Secured. Hash generated. | Green check |
| Failed | Upload failed. Try again. | Red error |

Important wording:

```txt
Say “Encrypting on your device...” before upload.
```

This reinforces zero-knowledge behavior.

---

## 15. Cards

Vault card:

```jsx
<div className="rounded-lg border border-vault-border bg-vault-surface p-6">
  ...
</div>
```

Evidence card must show:

```txt
file name
file size
upload date
status
formatted hash
visibility
download action
certificate action
verify action
```

Hash display:

```jsx
<div className="rounded bg-vault-bg p-3 font-mono text-[13px] tracking-wide text-teal break-all">
  {formatHash(hash)}
</div>
```

Always add a copy button.

---

## 16. Motion

| Interaction | Duration |
|---|---:|
| Hover/focus | 150ms |
| Small show/hide | 200ms |
| Drawer/panel | 250ms |
| Page transition | 300ms |
| Error shake | 300ms |
| Panic mode | 0ms |

Panic mode:

```txt
No fade.
No delay.
No slow modal after final trigger.
Immediate wipe and redirect.
```

---

## 17. Required Pages

Public:

```txt
/
 /about
/verify/:certId
/login
/register
/404
/access-denied
```

Vault:

```txt
/vault/dashboard
/vault/cases
/vault/cases/:id
/vault/certificates
/vault/settings
/panic
```

Do not forget:

```txt
404 page
access denied page
panic page
public verify page
```

---

## 18. Page Requirements

### Login/Register

- Vault style.
- Dark background.
- Centered card.
- Clear labels.
- Teal primary button.
- Consistent errors.
- No localStorage token storage.

### Dashboard

Show:

- Total cases.
- Total evidence files.
- Recent evidence.
- Recent certificates.
- Quick actions.
- Security status/info.

### Cases

Show:

- Case list.
- Status badges.
- Create button.
- Empty state.

### Case Detail

Show:

- Case title.
- Description.
- Evidence upload.
- Evidence list.
- Generate certificate action.
- Visibility mode.

### Public Verify

Show:

- Certificate ID input.
- Verification status.
- SHA-256 hash in monospace.
- Timestamp.
- Signature.
- Legal disclaimer.

### Panic Page

Show:

```txt
Session cleared.
You can safely close this page or return to login.
```

Do not show sensitive case/evidence data.

---

## 19. Accessibility

- Every input needs a label.
- Buttons need text or `aria-label`.
- Focus states must be visible.
- Do not rely on color only for status.
- Error text should be near input.
- Modal must be keyboard accessible.
- Hash copy buttons need accessible labels.

---

## 20. Copywriting Tone

Vault copy should be simple and serious.

Good:

```txt
Encrypting on your device...
Secured. Your evidence was encrypted before upload.
Your session expired. Please sign in again.
```

Avoid hype:

```txt
Military-grade cyber shield activated!
```

Public copy should sound credible and calm.

---

## 21. UI Final Checklist

Before finishing any page:

```txt
[ ] Correct layer: public or vault
[ ] Uses approved colors only
[ ] Uses shared Button/Input/Card/Loader
[ ] Hashes are monospace and chunked
[ ] Loading states are consistent
[ ] Error/warning/success colors are semantic
[ ] Responsive on mobile/tablet/desktop
[ ] Accessible labels and focus states exist
[ ] No sensitive data exposed
[ ] Panic behavior has no delay
```

---

## 22. Final Instruction for Claude Code

Build the remaining frontend using this guide. Do not invent new styles for every page. Public pages should feel like a serious editorial publication. Vault pages should feel like a secure encrypted workspace. Keep all loaders, buttons, cards, forms, hash displays, and state messages consistent.
