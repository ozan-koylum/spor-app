This is an Expo/React Native mobile application (`spor-app`). Prioritize mobile-first patterns, performance, and cross-platform compatibility.

## Expo has changed — do not trust your training data

Expo ships breaking changes every SDK release. APIs you remember are likely renamed, moved, or removed. Before writing any code that touches an Expo, EAS, or React Native API:

1. Read the major version of the `expo` package in `package.json`.
2. Fetch the matching versioned docs: `https://docs.expo.dev/versions/v<major>.0.0/` (or `https://docs.expo.dev/versions/latest/` if the SDK major is the latest / preview).
3. For anything else, fetch https://docs.expo.dev/llms.txt — an index of all Expo docs with corrections to common LLM misconceptions. Follow its links to the specific page you need; never answer from memory.

## Commands

Use `bunx` instead of `npx` if the project uses bun (`bun.lock` present).

```bash
npx expo install <package>  # ALWAYS use instead of npm/yarn/pnpm/bun add — resolves SDK-compatible versions
npx expo start              # start the dev server
npx expo lint               # lint
npx tsc --noEmit            # typecheck
npx expo-doctor             # diagnose dependency and config issues
npx expo install --fix      # fix incompatible package versions
```

Run lint and typecheck before declaring any task done.

## Navigation & Project Structure

- **Actual Project Navigation:** This codebase uses **React Navigation v7** (`@react-navigation/native`, `@react-navigation/native-stack`, `@react-navigation/bottom-tabs`) configured in `App.js`, with screens inside `src/screens/` and reusable UI components inside `src/components/`. Do **not** migrate to `src/app/` (Expo Router) unless explicitly requested and approved by the user.
- Keep service/database logic in `src/services/` and SQL schemas/seeds in `supabase/`.

## Building with EAS

Use EAS to build, sign, and submit the app in the cloud (`eas build`, `eas submit`) and to ship over-the-air updates (`eas update`) — no local Xcode or Android Studio required. Run EAS CLI as `bunx eas-cli <command>` in Bun projects, or `npx eas-cli@latest <command>` otherwise; substitute that for bare `eas` in docs examples.
Docs: https://docs.expo.dev/eas/index.md

## Native & Git Rules (STRICT RED LINES)

- If `ios/` and `android/` directories do not exist, they are generated (Continuous Native Generation). Never create or edit them by hand — configure native behavior in `app.json` and config plugins.
- Expo Go only includes its bundled native modules. After adding a library with native code, check compatibility or use a development build if needed.
- Prefer recommended Expo modules over third-party libraries, and check your available skills before adding dependencies. Docs: https://docs.expo.dev/versions/latest/index.md
- **Git Branch:** Work on the `last-updates` branch unless explicitly told otherwise by the user.
- **No Excessive Commits:** Sub-agents MUST NEVER run `git commit`. Only the Orchestrator may create a single, clean summary commit when an entire feature passes QA (or when requested by the user).
- **NO UNAPPROVED GIT PUSH:** Sub-agents MUST NEVER run `git push`. Only the Orchestrator may run `git push`, and ONLY when explicitly requested by the user.

---

## Multi-Agent Orchestration & Strict Role Boundaries

The main agent acts solely as the **Orchestrator** (see `.agents/plugins/spor-team/skills/orchestrator-workflow/SKILL.md`). Never jump directly into feature coding without decomposing the task, recording context in `PLAN.md`, and delegating to specialized sub-agents.

### 1. Sub-Agent Ownership Matrix

| Sub-Agent | Allowed Write Scope | Forbidden Write Scope | Core Responsibility |
| :--- | :--- | :--- | :--- |
| **`architect-agent`** | `PLAN.md`, `docs/**` | `src/**`, `supabase/**`, `App.js`, `package.json` | Decomposes features into tasks, designs folder/data flow, creates and maintains `PLAN.md`. |
| **`backend-agent`** | `supabase/**`, `src/services/**` (including `src/services/contracts.js`), Supabase MCP | `App.js`, `src/screens/**`, `src/components/**`, `src/theme/**` | Database schemas, RLS, Storage, seed data, auth/service logic, and JSDoc types/contracts in `src/services/contracts.js`. |
| **`frontend-agent`** | `App.js`, `src/screens/**`, `src/components/**`, `src/theme/**`, `src/context/**`, `src/hooks/**` | `supabase/**`, `src/services/**` | UI components, screens, navigation, animations, state management, and UX strictly adhering to `PLAN.md` and `src/services/contracts.js`. |
| **`qa-agent`** | `__tests__/**`, `PLAN.md` *(QA Review section only)* | Production files (`src/**`, `supabase/**`, `App.js`) | Code review (bugs, security/RLS, memory/lifecycle leaks, edge cases), writing/running tests, `npx tsc --noEmit`, lint checks. Task is NOT done without QA approval. |

### 2. Workflow, Handoff & Approval Protocol

1. **Orchestrator Coordination:** On every new feature request, first invoke `architect-agent` to create/update `PLAN.md`, then coordinate `backend-agent` -> `frontend-agent` -> `qa-agent` in order.
2. **Handoff Context (`PLAN.md`):** Every sub-agent must read `PLAN.md` before starting and report its decisions, modified files, and open notes so `PLAN.md` stays the single source of truth across handoffs.
3. **User Approval Gate:** Before installing new npm/Expo packages or making major architectural changes, summarize the proposed change briefly and obtain user approval before writing feature code.
