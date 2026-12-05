# Saath Frontend Architecture

## Tech Stack
- **React 19** + **TypeScript**
- **Vite 6** for fast bundling
- **Tailwind CSS v4** (`@tailwindcss/vite`) with custom warm editorial tokens (`--color-ivory`, `--color-espresso`, `--color-saffron`, `--color-sage`, `--color-gold`)
- **Lucide React** for iconography

## State & Flow
`src/App.tsx` coordinates client-side route state (`auth`, `onboarding`, `discover`, `interests`, `matches`, `profile`, `membership`) and in-memory state for:
- User profile & partner preferences
- Curated daily discovery stack & shortlist
- Received/sent interests with anchored prompt context
- Active conversations with turn-taking (`whoseTurn`), meeting proposals, and closure state

## Core Domain Entities
- `Profile`: Personal, career, cultural, dietary, verification, prompts, and `familyTake`.
- `InterestItem`: Anchored to a specific `promptQuestion` + personal `note`.
- `Conversation`: Tracks `whoseTurn`, `messages`, `meetingProposed`, and `weMetFeedback`.
