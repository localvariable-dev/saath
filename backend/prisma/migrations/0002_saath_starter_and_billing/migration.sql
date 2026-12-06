-- Add SAATH_STARTER tier and Razorpay billing metadata to Subscription
ALTER TYPE "MembershipTier" ADD VALUE IF NOT EXISTS 'SAATH_STARTER' AFTER 'FREE';

ALTER TABLE "Subscription"
  ADD COLUMN IF NOT EXISTS "billingCycle" TEXT NOT NULL DEFAULT 'MONTHLY',
  ADD COLUMN IF NOT EXISTS "razorpayOrderId" TEXT,
  ADD COLUMN IF NOT EXISTS "razorpayPaymentId" TEXT,
  ADD COLUMN IF NOT EXISTS "conciergeNote" TEXT;

ALTER TABLE "Subscription"
  ALTER COLUMN "priorityNotesLimit" SET DEFAULT 1;
