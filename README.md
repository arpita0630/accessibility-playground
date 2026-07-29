# ♿ Accessibility Playground

> **Phase: Foundations · Estimated hours: 5**
>
> Three production-ready WAI-ARIA components built from scratch in React + TypeScript — no component libraries.  
> Then shadcn/ui is installed and compared against the hand-rolled implementations in [`NOTES.md`](./NOTES.md).

---

## Table of Contents

- [Overview](#overview)
- [Live Demo](#live-demo)
- [Components](#components)
  - [Modal Dialog](#1-modal-dialog)
  - [Tabs](#2-tabs)
  - [Disclosure](#3-disclosure)
- [shadcn/ui Integration](#shadcnui-integration)
- [Project Structure](#project-structure)
- [Tech Stack](#tech-stack)
- [Getting Started](#getting-started)
- [Keyboard Reference](#keyboard-reference)
- [Evaluation Criteria](#evaluation-criteria)
- [Notes: Custom vs shadcn](#notes-custom-vs-shadcn)

---

## Overview

This playground exists for one reason: **you cannot review AI-generated accessible components if you don't understand accessibility yourself.** So we build three critical interactive patterns by hand first — Modal, Tabs, and Disclosure — following the [WAI-ARIA Authoring Practices Guide (APG)](https://www.w3.org/WAI/ARIA/apg/) exactly.

Each component is:

- ✅ Fully operable by **keyboard only** — no mouse required
- ✅ Correctly annotated with **ARIA roles, states and properties**
- ✅ **Focus-managed** — focus moves in, traps, and returns correctly
- ✅ Written in **TypeScript with no `any` escapes**
- ✅ Built with **zero component libraries** for the core implementations

After building the custom versions, we install [shadcn/ui](https://ui.shadcn.com/) (`npx shadcn@2.3.0 add dialog tabs`) and document every concrete gap between our hand-rolled code and what Radix UI provides. See [`NOTES.md`](./NOTES.md).

---

## Live Demo

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) — then **put your mouse away** and navigate entirely by keyboard.

---

## Components

### 1. Modal Dialog

> WAI-ARIA pattern: [Dialog (Modal)](https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/)  
> Source: [`src/components/Modal.tsx`](./src/components/Modal.tsx)

A modal dialog that fully satisfies the ARIA Dialog pattern.

**ARIA attributes:**

| Attribute | Value | Purpose |
|---|---|---|
| `role` | `"dialog"` | Identifies the element as a dialog |
| `aria-modal` | `"true"` | Tells AT that background content is inert |
| `aria-labelledby` | `"modal-title"` | Links dialog to its visible `<h2>` title |
| `tabIndex` | `-1` | Allows programmatic focus on the dialog root |

**Keyboard interaction:**

| Key | Behaviour |
|---|---|
| `Tab` | Move focus forward through focusable elements inside the dialog (wraps) |
| `Shift + Tab` | Move focus backward (wraps) |
| `Escape` | Close dialog, return focus to trigger element |
| Click overlay | Close dialog |

**Focus management:**
- On **open**: focus moves to the first focusable element inside the dialog
- On **close**: focus returns to the button that opened the dialog (`triggerRef`)
- **Background inert**: React 19's native `inert` attribute is applied to `<header>` and `<main>` while the dialog is open — background elements are completely removed from the Tab order and accessibility tree
- **Scroll lock**: `document.body.overflow = 'hidden'` with scrollbar-width compensation prevents background scroll

**Props:**

```tsx
interface ModalProps {
  isOpen: boolean;                         // controls visibility
  onClose: () => void;                     // close callback
  title: string;                           // visible heading + aria-labelledby target
  children: React.ReactNode;               // dialog body content
  triggerRef: RefObject<HTMLElement | null>; // focus returns here on close
}
```

---

### 2. Tabs

> WAI-ARIA pattern: [Tabs (Automatic Activation)](https://www.w3.org/WAI/ARIA/apg/patterns/tabs/)  
> Source: [`src/components/Tabs.tsx`](./src/components/Tabs.tsx)

A tab widget implementing the roving tabindex pattern with automatic activation (focus follows selection).

**ARIA attributes:**

| Attribute | Applied to | Purpose |
|---|---|---|
| `role="tablist"` | Tab container | Groups all tab buttons |
| `role="tab"` | Each button | Identifies as a tab trigger |
| `role="tabpanel"` | Each panel | Identifies as the content panel |
| `aria-selected` | Active tab | `"true"` on selected, `"false"` on others |
| `aria-controls` | Each tab | Links tab → panel via ID |
| `aria-labelledby` | Each panel | Links panel → tab via ID |

**Keyboard interaction:**

| Key | Behaviour |
|---|---|
| `←` / `→` Arrow | Move focus between tabs (wraps at edges); activates tab automatically |
| `Home` | Jump to first tab |
| `End` | Jump to last tab |
| `Tab` | Move focus out of the tab list into the active panel |

**Roving tabindex:**  
Only the active tab has `tabIndex={0}`. All others have `tabIndex={-1}`. This matches native OS widget behaviour — Tab skips inactive tabs; Arrow keys navigate within the group.

**Props:**

```tsx
interface Tab {
  id: string;               // unique ID for aria-controls/aria-labelledby
  label: string;            // visible tab button text
  content: React.ReactNode; // panel content
}

interface TabsProps {
  tabs: Tab[];
  defaultActiveId?: string; // initial active tab (defaults to first)
}
```

---

### 3. Disclosure

> WAI-ARIA pattern: [Disclosure](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/)  
> Source: [`src/components/Disclosure.tsx`](./src/components/Disclosure.tsx)

A show/hide disclosure widget — also usable as an accordion with `singleExpand`. Each item's content is fully hidden using the HTML `hidden` attribute when collapsed.

**ARIA attributes:**

| Attribute | Applied to | Purpose |
|---|---|---|
| `aria-expanded` | Toggle button | `true` when panel is visible, `false` when hidden |
| `aria-controls` | Toggle button | Links button → panel via ID |
| `role="region"` | Panel | Identifies the content as a landmark region |
| `aria-labelledby` | Panel | Links panel → button via ID |
| `hidden` | Panel (when closed) | Removes panel from DOM, accessibility tree, and Tab order |
| `aria-hidden="true"` | Chevron icon | Hides decorative icon from AT |

**Keyboard interaction:**

Handled natively by `<button>` — no custom key handler required.

| Key | Behaviour |
|---|---|
| `Enter` | Toggle open/close |
| `Space` | Toggle open/close |
| `Tab` | Move to next focusable element on page |

**The `hidden` attribute vs `display: none`:**  
Both visually hide and remove from the accessibility tree. `hidden` is the semantic HTML attribute — it's understood directly by browsers and AT without CSS. It guarantees collapsed content **cannot receive focus**, which `visibility: hidden` alone does not.

**Props:**

```tsx
interface DisclosureItem {
  id: string;               // unique ID for panel/button
  question: string;         // toggle button label
  answer: React.ReactNode;  // collapsible panel content
}

interface DisclosureProps {
  items: DisclosureItem[];
  singleExpand?: boolean;   // accordion mode: only one open at a time
}
```

---

## shadcn/ui Integration

Installed via:

```bash
npx shadcn@2.3.0 add dialog tabs
```

This added:
- `components.json` — shadcn configuration (style: default, baseColor: slate, cssVariables: true)
- `src/lib/utils.ts` — `cn()` helper combining `clsx` + `tailwind-merge`
- `src/components/ui/dialog.tsx` — Radix `@radix-ui/react-dialog` wrapper
- `src/components/ui/tabs.tsx` — Radix `@radix-ui/react-tabs` wrapper

For a detailed side-by-side analysis of **8 concrete gaps** between our custom implementations and shadcn/Radix, read [`NOTES.md`](./NOTES.md).

**Summary of gaps (custom → shadcn):**

| Concern | Custom | shadcn / Radix |
|---|---|---|
| Portal rendering | ❌ In-place (z-index risk) | ✅ `document.body` portal |
| Body scroll lock | ✅ Implemented | ✅ + scrollbar compensation |
| Focus trap | ⚠️ Manual `querySelectorAll` | ✅ `@radix-ui/react-focus-scope` |
| Roving tabindex | ⚠️ Manual, no RTL/disabled | ✅ `RovingFocusGroup` |
| Exit animations | ❌ Instant unmount | ✅ `data-state` CSS + delayed unmount |
| Compound composition | ❌ Monolithic props | ✅ Named compound exports |
| Nested dialogs | ❌ Breaks | ✅ Dialog stack + layered Escape |
| TypeScript types | ✅ Narrow explicit interfaces | ✅ Inherited via `ComponentPropsWithoutRef` |

---

## Project Structure

```
playground/
├── src/
│   ├── components/
│   │   ├── Modal.tsx          # Custom WAI-ARIA modal dialog
│   │   ├── Modal.css
│   │   ├── Tabs.tsx           # Custom WAI-ARIA tabs
│   │   ├── Tabs.css
│   │   ├── Disclosure.tsx     # Custom WAI-ARIA disclosure
│   │   ├── Disclosure.css
│   │   └── ui/
│   │       ├── dialog.tsx     # shadcn/ui dialog (Radix-based)
│   │       └── tabs.tsx       # shadcn/ui tabs (Radix-based)
│   ├── lib/
│   │   └── utils.ts           # cn() helper
│   ├── App.tsx                # Root — wires all three components
│   ├── App.css
│   ├── index.css              # Global styles + Tailwind layers
│   └── main.tsx               # ReactDOM.createRoot entry
├── NOTES.md                   # Custom vs shadcn comparison (8 gaps)
├── components.json            # shadcn/ui config
├── vite.config.ts
├── tsconfig.json
├── tailwind.config.js
└── package.json
```

---

## Tech Stack

| Tool | Version | Purpose |
|---|---|---|
| React | 19.x | UI framework |
| TypeScript | ~6.0 | Type safety (no `any` escapes) |
| Vite | 8.x | Dev server + bundler |
| Tailwind CSS | 3.x | Utility CSS |
| shadcn/ui | 2.3.0 | Generated dialog + tabs (for comparison) |
| Radix UI | latest | Primitives used by shadcn |
| oxlint | 1.x | Linter |

---

## Getting Started

**Prerequisites:** Node.js 18+

```bash
# 1. Install dependencies
npm install

# 2. Start development server
npm run dev

# 3. Open in browser
# http://localhost:5173

# Lint
npm run lint

# Type-check + build
npm run build
```

---

## Keyboard Reference

Navigate the entire demo page without a mouse:

| Component | Keys |
|---|---|
| **Modal** | `Tab` to button → `Enter`/`Space` to open → `Tab`/`Shift+Tab` inside → `Escape` to close |
| **Tabs** | `Tab` to tablist → `←`/`→` to switch tabs → `Tab` into panel |
| **Disclosure** | `Tab` to each button → `Enter`/`Space` to toggle |

**Focus indicators:** Every interactive element has a high-contrast `:focus-visible` outline — never suppressed.

---

## Evaluation Criteria

Checklist per the project brief:

- [x] All three components operate **fully by keyboard** (Tab, Escape, arrows where required)
- [x] **Modal traps focus** and returns it on close
- [x] **`NOTES.md` names at least two concrete gaps** between custom and shadcn (we found eight)
- [x] **TypeScript compiles with no `any` escapes** in component props

---

## Notes: Custom vs shadcn

Read [`NOTES.md`](./NOTES.md) for the full analysis.

The document covers:

1. **Portal rendering** — z-index and stacking context risks of in-place rendering
2. **Scroll locking** — `overflow: hidden` + scrollbar-width compensation
3. **Focus trap** — `querySelectorAll` gaps vs. `@radix-ui/react-focus-scope`
4. **Roving tabindex** — RTL, disabled tab skipping, dynamic DOM changes
5. **Exit animations** — `data-state` CSS pattern vs. instant unmount
6. **Compound composition** — monolithic props vs. named compound exports
7. **Nested dialogs** — dialog stack, layered Escape, auto z-index
8. **TypeScript types** — explicit interfaces vs. inherited `ComponentPropsWithoutRef`

---

<div align="center">

Built with ♿ and ⌨️ — keyboard first, mouse optional.

</div>
