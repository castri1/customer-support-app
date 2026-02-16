# AGENTS.md

This repository is a Next.js (App Router) app using TypeScript, Tailwind CSS,
Radix UI primitives, and shadcn/ui components. These notes are for agentic
coding tools working in this repo.

--------------------------------------------------------------------------------
Project Commands
--------------------------------------------------------------------------------

Package manager:
- Use `pnpm` (see `pnpm-lock.yaml`).

Run the app:
- Dev server: `pnpm dev` (Next.js with Turbopack)
- Production build: `pnpm build`
- Production start: `pnpm start`

Linting:
- Lint: `pnpm lint` (Next.js ESLint config)

Tests:
- No test runner is configured in `package.json`.
- There is no built-in single-test command. If tests are added later,
  prefer a command that can filter by file or test name.

Notes on single-test execution:
- If a test framework is introduced (e.g., Vitest/Jest/Playwright), document
  both a file-only run and a name-pattern run.

--------------------------------------------------------------------------------
Repository Rules (Cursor / Copilot)
--------------------------------------------------------------------------------

- No `.cursor/rules/*`, `.cursorrules`, or `.github/copilot-instructions.md`
  files were found in this repository.
- If these appear later, mirror their contents here.

--------------------------------------------------------------------------------
Code Style and Conventions
--------------------------------------------------------------------------------

Language and framework:
- TypeScript + React 19 + Next.js App Router.
- Client components include the `"use client"` directive at the top.

Imports:
- Use absolute aliases from `tsconfig.json` and `components.json`:
  - `@/components`, `@/components/ui`, `@/lib`, `@/hooks`, `@/lib/utils`.
- Order imports by origin and type:
  1) React/Next, 2) third-party, 3) internal aliases, 4) relative imports.
- Prefer `import type { ... }` for types.

Formatting:
- The codebase currently mixes single and double quotes; do not reformat
  unrelated files. Follow the local file style.
- Use Prettier-like wrapping: break long JSX props and object literals.
- Keep Tailwind class lists readable and grouped by purpose.

Components:
- Function components are the norm; use `export default function Name()`
  for page-level components.
- UI primitives live under `components/ui/` (shadcn/ui style).
- Use `cn` from `lib/utils` for className composition.

TypeScript usage:
- Strict mode is enabled. Avoid `any` and use precise types.
- Favor `type` and `interface` with explicit fields.
- Prefer unions for enum-like values (see `lib/types.ts`).
- Use `Omit`, `Partial`, and `Record` for derived shapes where appropriate.

Naming conventions:
- Components: PascalCase (e.g., `TicketConversation`).
- Hooks: `useThing` naming (see `hooks/use-toast.ts`).
- Types: PascalCase, domain nouns (e.g., `Ticket`, `SellerAnalytics`).
- Functions: camelCase, verb-first for actions (e.g., `getTickets`).

File organization:
- App Router pages in `app/`.
- Shared logic in `lib/`.
- Complex UI sections in `components/`.
- shadcn/ui components in `components/ui/`.

State and side effects:
- Use React hooks (`useState`, `useEffect`, `useCallback`).
- Keep async side effects inside `useEffect` or callbacks.
- Prefer derived values in render instead of extra state.

Error handling:
- Service layer functions return `null` when not found; callers should guard.
- Prefer `try/finally` for loading-state cleanup (see `components/inbox.tsx`).
- Use user-facing toasts for success/failure where appropriate (e.g., `sonner`).

Data and services:
- `lib/services.ts` is a mock service layer returning Promises.
- Avoid mutating data outside the in-memory store; use helper functions.
- When adding new service methods, mirror patterns used in existing ones.

Styling:
- Tailwind CSS is the primary styling system (`app/globals.css`).
- Use theme tokens defined in `tailwind.config.ts` (e.g., `bg-card`).
- Prefer semantic classes over custom hex values.

Accessibility:
- Include `sr-only` text for icon-only buttons.
- Use proper labels and ARIA where Radix components require it.

Next.js specifics:
- Metadata and viewport are defined in `app/layout.tsx`.
- Avoid accessing `window` or browser APIs in Server Components.
- If a component uses browser APIs, mark it as `"use client"`.

Quality checks before shipping:
- `pnpm lint`
- `pnpm build`

--------------------------------------------------------------------------------
Agent Behaviors
--------------------------------------------------------------------------------

- Minimize unrelated reformatting.
- Respect existing patterns in each file.
- Keep changes small and targeted unless refactoring is requested.
- Update this document if project commands or rules change.
