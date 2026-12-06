-- CreateEnum
CREATE TYPE "Locale" AS ENUM ('mr', 'en');
CREATE TYPE "ManagedBy" AS ENUM ('SELF', 'PARENT_GUARDIAN', 'SIBLING', 'CLOSE_FRIEND');
CREATE TYPE "MarriageTimeline" AS ENUM ('WITHIN_6_MONTHS', 'WITHIN_1_YEAR', 'ONE_TO_TWO_YEARS', 'GETTING_TO_KNOW_FIRST');
CREATE TYPE "DietType" AS ENUM ('VEGETARIAN', 'EGGETARIAN', 'NON_VEGETARIAN', 'VEGAN', 'JAIN');
CREATE TYPE "PrivacyMode" AS ENUM ('OPEN_TO_VERIFIED', 'BLURRED_UNTIL_INTEREST', 'DISCREET_NO_PUBLIC_SEARCH');
CREATE TYPE "ManglikStatus" AS ENUM ('NO', 'YES', 'ANSHIK', 'DO_NOT_BELIEVE');
CREATE TYPE "FamilyValuesType" AS ENUM ('TRADITIONAL', 'MODERATE', 'PROGRESSIVE');
CREATE TYPE "RelocationPreference" AS ENUM ('OPEN_TO_RELOCATE', 'PREFER_SAME_CITY', 'FLEXIBLE_GLOBALLY');
CREATE TYPE "PromptCategory" AS ENUM ('VALUES', 'LIFESTYLE', 'FAMILY', 'FUTURE');
CREATE TYPE "InterestStatus" AS ENUM ('PENDING', 'ACCEPTED', 'DECLINED');
CREATE TYPE "ConversationTurn" AS ENUM ('YOURS', 'THEIRS', 'NEW');
CREATE TYPE "WeMetStatus" AS ENUM ('NOT_YET', 'MET_POSITIVE', 'MET_NO_SPARK');
CREATE TYPE "MeetingType" AS ENUM ('COFFEE', 'VIDEO_CALL', 'FAMILY_INTRO');
CREATE TYPE "MeetingStatus" AS ENUM ('PROPOSED', 'ACCEPTED', 'DECLINED');
CREATE TYPE "VerificationKind" AS ENUM ('GOVT_ID', 'WORK_EDU', 'SELFIE');
CREATE TYPE "VerificationStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');
CREATE TYPE "MembershipTier" AS ENUM ('FREE', 'SAATH_PLUS', 'SAATH_CONCIERGE');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "email" TEXT,
    "phone" TEXT,
    "preferredLocale" "Locale" NOT NULL DEFAULT 'mr',
    "phoneVerified" BOOLEAN NOT NULL DEFAULT false,
    "emailVerified" BOOLEAN NOT NULL DEFAULT false,
    "isSuspended" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "User_email_key" ON "User"("email");
CREATE UNIQUE INDEX "User_phone_key" ON "User"("phone");

CREATE TABLE "RefreshToken" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "revokedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "RefreshToken_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "RefreshToken_tokenHash_key" ON "RefreshToken"("tokenHash");

CREATE TABLE "CoManagerAccess" (
    "id" TEXT NOT NULL,
    "ownerId" TEXT NOT NULL,
    "managerId" TEXT,
    "inviteEmail" TEXT,
    "invitePhone" TEXT,
    "role" "ManagedBy" NOT NULL,
    "canRespond" BOOLEAN NOT NULL DEFAULT false,
    "acceptedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "CoManagerAccess_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Profile" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "nameEn" TEXT,
    "age" INTEGER NOT NULL,
    "gender" TEXT NOT NULL,
    "height" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "cityEn" TEXT,
    "hometown" TEXT NOT NULL,
    "hometownEn" TEXT,
    "relocation" "RelocationPreference" NOT NULL DEFAULT 'OPEN_TO_RELOCATE',
    "managedBy" "ManagedBy" NOT NULL DEFAULT 'SELF',
    "timeline" "MarriageTimeline" NOT NULL DEFAULT 'WITHIN_1_YEAR',
    "faith" TEXT NOT NULL,
    "community" TEXT NOT NULL,
    "subCommunity" TEXT,
    "gotra" TEXT,
    "rashi" TEXT,
    "nakshatra" TEXT,
    "manglik" "ManglikStatus",
    "nativePlace" TEXT,
    "mamakul" TEXT,
    "familyBackground" JSONB,
    "annualIncomeRange" TEXT,
    "motherTongue" TEXT NOT NULL DEFAULT 'मराठी',
    "education" TEXT NOT NULL,
    "profession" TEXT NOT NULL,
    "company" TEXT NOT NULL,
    "diet" "DietType" NOT NULL DEFAULT 'VEGETARIAN',
    "habits" TEXT NOT NULL,
    "verifiedId" BOOLEAN NOT NULL DEFAULT false,
    "verifiedWork" BOOLEAN NOT NULL DEFAULT false,
    "verifiedSelfie" BOOLEAN NOT NULL DEFAULT false,
    "activeLabel" TEXT NOT NULL DEFAULT 'आज सक्रिय',
    "lastActiveAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "privacyMode" "PrivacyMode" NOT NULL DEFAULT 'OPEN_TO_VERIFIED',
    "matchNote" TEXT,
    "matchNoteEn" TEXT,
    "convoStarters" TEXT[],
    "convoStartersEn" TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Profile_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Profile_userId_key" ON "Profile"("userId");

CREATE TABLE "PhotoItem" (
    "id" TEXT NOT NULL,
    "profileId" TEXT NOT NULL,
    "objectKey" TEXT NOT NULL,
    "blurredKey" TEXT,
    "publicUrl" TEXT,
    "caption" TEXT NOT NULL,
    "captionEn" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "PhotoItem_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "PromptTemplate" (
    "id" TEXT NOT NULL,
    "category" "PromptCategory" NOT NULL,
    "questionMr" TEXT NOT NULL,
    "questionEn" TEXT NOT NULL,
    "placeholderMr" TEXT NOT NULL,
    "placeholderEn" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT "PromptTemplate_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "PromptItem" (
    "id" TEXT NOT NULL,
    "profileId" TEXT NOT NULL,
    "templateId" TEXT,
    "category" "PromptCategory" NOT NULL,
    "question" TEXT NOT NULL,
    "questionEn" TEXT,
    "answer" TEXT NOT NULL,
    "answerEn" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT "PromptItem_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "FamilyTake" (
    "id" TEXT NOT NULL,
    "profileId" TEXT NOT NULL,
    "authorName" TEXT NOT NULL,
    "relation" TEXT NOT NULL,
    "quote" TEXT NOT NULL,
    "quoteEn" TEXT,
    "inviteToken" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "FamilyTake_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "FamilyTake_profileId_key" ON "FamilyTake"("profileId");
CREATE UNIQUE INDEX "FamilyTake_inviteToken_key" ON "FamilyTake"("inviteToken");

CREATE TABLE "PartnerPreferences" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "ageMin" INTEGER NOT NULL DEFAULT 24,
    "ageMax" INTEGER NOT NULL DEFAULT 34,
    "cities" TEXT[],
    "faiths" TEXT[],
    "subCommunities" TEXT[],
    "diets" "DietType"[],
    "manglikPreference" TEXT NOT NULL DEFAULT 'Any',
    "familyValues" "FamilyValuesType"[],
    "minIncomeRange" TEXT,
    "verifiedOnly" BOOLEAN NOT NULL DEFAULT true,
    "timeline" TEXT NOT NULL DEFAULT 'Within 1 year',
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "PartnerPreferences_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "PartnerPreferences_userId_key" ON "PartnerPreferences"("userId");

CREATE TABLE "InterestItem" (
    "id" TEXT NOT NULL,
    "senderId" TEXT NOT NULL,
    "receiverId" TEXT NOT NULL,
    "anchoredTarget" TEXT NOT NULL,
    "note" TEXT NOT NULL,
    "isPriority" BOOLEAN NOT NULL DEFAULT false,
    "status" "InterestStatus" NOT NULL DEFAULT 'PENDING',
    "declineReason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "respondedAt" TIMESTAMP(3),
    CONSTRAINT "InterestItem_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "InterestItem_senderId_receiverId_key" ON "InterestItem"("senderId", "receiverId");
CREATE INDEX "InterestItem_receiverId_status_idx" ON "InterestItem"("receiverId", "status");

CREATE TABLE "Shortlist" (
    "id" TEXT NOT NULL,
    "ownerId" TEXT NOT NULL,
    "targetId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Shortlist_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Shortlist_ownerId_targetId_key" ON "Shortlist"("ownerId", "targetId");

CREATE TABLE "DiscoverPass" (
    "id" TEXT NOT NULL,
    "ownerId" TEXT NOT NULL,
    "targetId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "DiscoverPass_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "DiscoverPass_ownerId_targetId_key" ON "DiscoverPass"("ownerId", "targetId");

CREATE TABLE "Conversation" (
    "id" TEXT NOT NULL,
    "participantAId" TEXT NOT NULL,
    "participantBId" TEXT NOT NULL,
    "lastTurnUserId" TEXT,
    "turnState" "ConversationTurn" NOT NULL DEFAULT 'NEW',
    "anchoredContext" TEXT NOT NULL,
    "weMetStatusA" "WeMetStatus" NOT NULL DEFAULT 'NOT_YET',
    "weMetStatusB" "WeMetStatus" NOT NULL DEFAULT 'NOT_YET',
    "closedById" TEXT,
    "closedReason" TEXT,
    "closedAt" TIMESTAMP(3),
    "lastMessageAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Conversation_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Conversation_participantAId_participantBId_key" ON "Conversation"("participantAId", "participantBId");
CREATE INDEX "Conversation_participantAId_closedAt_idx" ON "Conversation"("participantAId", "closedAt");
CREATE INDEX "Conversation_participantBId_closedAt_idx" ON "Conversation"("participantBId", "closedAt");

CREATE TABLE "ChatMessage" (
    "id" TEXT NOT NULL,
    "conversationId" TEXT NOT NULL,
    "senderId" TEXT,
    "isSystem" BOOLEAN NOT NULL DEFAULT false,
    "text" TEXT NOT NULL,
    "anchoredTo" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ChatMessage_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "ChatMessage_conversationId_createdAt_idx" ON "ChatMessage"("conversationId", "createdAt");

CREATE TABLE "MeetingProposal" (
    "id" TEXT NOT NULL,
    "messageId" TEXT NOT NULL,
    "type" "MeetingType" NOT NULL,
    "dateLabel" TEXT NOT NULL,
    "location" TEXT NOT NULL,
    "status" "MeetingStatus" NOT NULL DEFAULT 'PROPOSED',
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "MeetingProposal_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "MeetingProposal_messageId_key" ON "MeetingProposal"("messageId");

CREATE TABLE "VerificationRequest" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "kind" "VerificationKind" NOT NULL,
    "documentKey" TEXT NOT NULL,
    "status" "VerificationStatus" NOT NULL DEFAULT 'PENDING',
    "reviewerId" TEXT,
    "reviewNote" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "reviewedAt" TIMESTAMP(3),
    CONSTRAINT "VerificationRequest_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "ReportBlock" (
    "id" TEXT NOT NULL,
    "reporterId" TEXT NOT NULL,
    "reportedUserId" TEXT NOT NULL,
    "reason" TEXT NOT NULL,
    "details" TEXT,
    "isBlocked" BOOLEAN NOT NULL DEFAULT true,
    "resolvedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ReportBlock_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "ReportBlock_reporterId_reportedUserId_idx" ON "ReportBlock"("reporterId", "reportedUserId");

CREATE TABLE "Subscription" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "tier" "MembershipTier" NOT NULL DEFAULT 'FREE',
    "dailyIntroLimit" INTEGER NOT NULL DEFAULT 6,
    "priorityNotesLimit" INTEGER NOT NULL DEFAULT 2,
    "renewsAt" TIMESTAMP(3),
    "canceledAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "Subscription_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Subscription_userId_key" ON "Subscription"("userId");

CREATE TABLE "FamilyCardToken" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "FamilyCardToken_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "FamilyCardToken_token_key" ON "FamilyCardToken"("token");

-- Foreign Keys
ALTER TABLE "RefreshToken" ADD CONSTRAINT "RefreshToken_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "CoManagerAccess" ADD CONSTRAINT "CoManagerAccess_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "CoManagerAccess" ADD CONSTRAINT "CoManagerAccess_managerId_fkey" FOREIGN KEY ("managerId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "Profile" ADD CONSTRAINT "Profile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "PhotoItem" ADD CONSTRAINT "PhotoItem_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "Profile"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "PromptItem" ADD CONSTRAINT "PromptItem_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "Profile"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "FamilyTake" ADD CONSTRAINT "FamilyTake_profileId_fkey" FOREIGN KEY ("profileId") REFERENCES "Profile"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "PartnerPreferences" ADD CONSTRAINT "PartnerPreferences_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "InterestItem" ADD CONSTRAINT "InterestItem_senderId_fkey" FOREIGN KEY ("senderId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "InterestItem" ADD CONSTRAINT "InterestItem_receiverId_fkey" FOREIGN KEY ("receiverId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Shortlist" ADD CONSTRAINT "Shortlist_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Shortlist" ADD CONSTRAINT "Shortlist_targetId_fkey" FOREIGN KEY ("targetId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "DiscoverPass" ADD CONSTRAINT "DiscoverPass_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "DiscoverPass" ADD CONSTRAINT "DiscoverPass_targetId_fkey" FOREIGN KEY ("targetId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Conversation" ADD CONSTRAINT "Conversation_participantAId_fkey" FOREIGN KEY ("participantAId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Conversation" ADD CONSTRAINT "Conversation_participantBId_fkey" FOREIGN KEY ("participantBId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ChatMessage" ADD CONSTRAINT "ChatMessage_conversationId_fkey" FOREIGN KEY ("conversationId") REFERENCES "Conversation"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ChatMessage" ADD CONSTRAINT "ChatMessage_senderId_fkey" FOREIGN KEY ("senderId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "MeetingProposal" ADD CONSTRAINT "MeetingProposal_messageId_fkey" FOREIGN KEY ("messageId") REFERENCES "ChatMessage"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "VerificationRequest" ADD CONSTRAINT "VerificationRequest_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ReportBlock" ADD CONSTRAINT "ReportBlock_reporterId_fkey" FOREIGN KEY ("reporterId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "ReportBlock" ADD CONSTRAINT "ReportBlock_reportedUserId_fkey" FOREIGN KEY ("reportedUserId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "Subscription" ADD CONSTRAINT "Subscription_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "FamilyCardToken" ADD CONSTRAINT "FamilyCardToken_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
