# Saath — Intentional Matrimony

A modern, context-first matrimonial web frontend designed around the principles of **less browsing, more context**, transparent turn-taking, and built-in trust & safety.

## Design Philosophy

Saath replaces high-volume, appearance-only swiping with intentional, structured storytelling:

- **Content as the unit of choice**: Respond directly to a prompt, photo, or family note.
- **Zero blank-chat anxiety**: Every interest and match carries anchored context plus optional Convo Starters.
- **Curated daily cadence**: Capped daily introductions prevent swipe fatigue.
- **Built-in trust & safety**: 3-layer verification, Discreet Photo Mode, Family-Safe Profile Cards, and in-chat Safety Nudges.

## Implemented Screens

1. **Auth & Entry** (`AuthScreen.tsx`) — Mobile OTP / Email login, signup, and instant demo mode.
2. **Progressive Onboarding** (`OnboardingFlow.tsx`) — 6-step builder with live Prompt Coach, verification toggles, and live preview.
3. **Discover** (`DiscoverView.tsx`) — Curated daily introductions, search/filters, shortlist, pass/undo, and Convo Starters modal.
4. **Interests & Shortlist** (`InterestsView.tsx`) — Received, Sent, and Shortlisted tabs with full context.
5. **Matches & Chat** (`ChatView.tsx`) — Turn-taking indicators, Meeting scheduler, Family Card share, We Met feedback, and Graceful Exit.
6. **My Profile & Preferences** (`ProfileView.tsx`) — Prompt editor, Discreet Mode, Family Take invite, and partner filters.
7. **Membership** (`MembershipView.tsx`) — Transparent, control-focused pricing tiers.

## Local Development

```bash
npm install
npm run dev
```

To type-check and build for production:

```bash
npm run typecheck
npm run build
```
