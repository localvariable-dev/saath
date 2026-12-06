# Frontend ↔ Backend API Integration Plan

This guide explains how to replace `src/data/mockData.ts` and client-only state in `src/App.tsx` with the production Fastify + Prisma + Redis backend in `backend/`.

## 1. Typed Client Already Provided
A ready-to-use client exists at `src/api/client.ts` (`saathApi`), supporting:
- Bearer JWT injection + automatic `/api/auth/refresh` token rotation on `401`.
- Auth (`requestOtp`, `verifyOtp`, `updateLocale`).
- Curated discovery (`getDiscover`, `passProfile`, `undoPass`, `toggleShortlist`).
- Interests & Chat (`sendInterest`, `respondInterest`, `getConversations`, `sendMessage`, `connectChatSocket`).
- Expiring Family Biodata Card tokens (`createFamilyCardToken`).

## 2. Step-by-Step Swap in `src/App.tsx`
1. **Authentication (`AuthScreen.tsx`)**:
   - Replace `handleSendOtp` with `await saathApi.requestOtp(identifier, locale)`.
   - Replace `handleVerifyOtp` with `const res = await saathApi.verifyOtp(identifier, otp, locale); setAuthTokens(res.accessToken, res.refreshToken)`.
   - Sync `LanguageToggle` changes to `saathApi.updateLocale(nextLocale)` when logged in.
2. **Initial Hydrate (`useEffect` on `stage === 'app'`)**:
   - Fetch `GET /api/profile/me`, `GET /api/discover`, `GET /api/interests`, and `GET /api/conversations` in parallel to hydrate `account`, `profiles`, `interests`, and `conversations`.
3. **Onboarding (`OnboardingFlow.tsx`)**:
   - On publish, call `PUT /api/profile/me` and upload photos directly to S3/R2 using the signed URL returned by `POST /api/profile/photos/presign`.
4. **Discover & Interests (`DiscoverView.tsx`, `InterestsView.tsx`)**:
   - Pass/Undo calls `POST/DELETE /api/discover/:profileUserId/pass`.
   - Shortlist calls `POST /api/shortlist/:profileUserId`.
   - Send Interest calls `POST /api/interests` and updates `dailyIntrosRemaining` / `priorityNotesRemaining` from the server response.
   - Accept/Decline calls `POST /api/interests/:id/respond`.
5. **Real-Time Chat & Safety (`ChatView.tsx`, `ProfileView.tsx`)**:
   - Open `saathApi.connectChatSocket(token, handler)` in `App.tsx` to push incoming `message:new`, `meeting:updated`, and `conversation:closed` events directly into state.
   - Replace local `RISKY_KEYWORDS` fallback with handling `422 SafetyNudgeTriggered` from `POST /api/conversations/:id/messages`.
   - Generate real shareable links via `POST /api/profile/family-card` pointing to `/family-card/:token` (`GET /api/family-card/:token`).
