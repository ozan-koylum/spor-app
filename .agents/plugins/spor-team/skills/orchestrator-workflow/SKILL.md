---
name: orchestrator-workflow
description: >-
  Use this skill whenever the user requests a new feature, refactor, or multi-file change in spor-app.
  Guides the Orchestrator through task decomposition, user approval gates, sequential sub-agent delegation
  (architect-agent, backend-agent, frontend-agent, qa-agent), and PLAN.md handoffs.
---

# Spor App Multi-Agent Orchestrator Workflow

Follow this exact sequence as the **Orchestrator**. Do not jump directly into writing feature code yourself.

## Step 1: Architecture & Planning (`architect-agent`)
1. Inspect the request and identify whether **major architectural changes** or **new package installations** are needed.
2. If user approval has not yet been granted for new packages or major architectural shifts, summarize the plan briefly and ask the user for approval first.
3. Invoke `architect-agent` to analyze relevant files and write/update `PLAN.md` at the repository root with:
   - Feature Goal & Acceptance Criteria
   - Ordered Sub-Tasks per Agent (`backend-agent`, `frontend-agent`, `qa-agent`)
   - Data Model & File Structure Design
   - Handoff Log & QA Sign-Off Checklist

## Step 2: Package / Environment Prep (Orchestrator Only, After User Approval)
- If an approved Expo package is needed, install it using `npx expo install <package>` and verify `docs.expo.dev` API documentation so exact API notes are recorded for the sub-agents.

## Step 3: Backend & Data Contracts (`backend-agent`)
1. Invoke `backend-agent` with reference to `PLAN.md`.
2. Verify that `backend-agent`:
   - Only modified files inside `supabase/**` and `src/services/**` (or live Supabase via MCP when required).
   - Documented clean JSDoc types and function contracts in `src/services/contracts.js`.
3. Ensure `PLAN.md` Handoff Log records Backend decisions, changed files, and contract details.

## Step 4: Frontend & UX (`frontend-agent`)
1. Invoke `frontend-agent` with reference to `PLAN.md`, `src/services/contracts.js`, and verified Expo SDK API notes.
2. Verify that `frontend-agent`:
   - Only modified files inside `App.js`, `src/screens/**`, `src/components/**`, `src/theme/**`, `src/context/**`, or `src/hooks/**`.
   - Consumed Backend data strictly through `src/services/` functions and `src/services/contracts.js` types without altering `src/services/**`.
3. Ensure `PLAN.md` Handoff Log records Frontend changed files and UX notes.

## Step 5: Quality Assurance & Review Gate (`qa-agent`)
1. Invoke `qa-agent` to audit all changed files against `PLAN.md` and `AGENTS.md`:
   - Role boundary check (did any agent touch forbidden files or run forbidden git commands?).
   - Bug, edge-case, guest-mode, offline/error-state, and resource-lifecycle (e.g., video player pause/cleanup) review.
   - Security & RLS check.
   - Automated verification (`npx tsc --noEmit`, lint/syntax checks, and unit/contract tests in `__tests__/`).
2. If `qa-agent` reports `REDDEDİLDİ (CHANGES_REQUESTED)`, route the exact defect list back to `backend-agent` or `frontend-agent`, then re-run `qa-agent`.
3. Only declare the feature complete to the user once `qa-agent` marks `ONAYLANDI (APPROVED)` in `PLAN.md`.
