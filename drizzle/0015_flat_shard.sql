-- Convert existing UTC wall-clock timestamps to KST before switching defaults.
DO $$
BEGIN
  IF to_regclass('public.admins') IS NOT NULL THEN
    UPDATE "admins" SET
      "createdAt" = "createdAt" + interval '9 hours',
      "updatedAt" = "updatedAt" + interval '9 hours';
  END IF;

  IF to_regclass('public.commissions') IS NOT NULL THEN
    UPDATE "commissions" SET
      "dueDate" = "dueDate" + interval '9 hours',
      "paidDate" = CASE WHEN "paidDate" IS NULL THEN NULL ELSE "paidDate" + interval '9 hours' END,
      "createdAt" = "createdAt" + interval '9 hours',
      "updatedAt" = "updatedAt" + interval '9 hours';
  END IF;

  IF to_regclass('public.construction_records') IS NOT NULL THEN
    UPDATE "construction_records" SET
      "createdAt" = "createdAt" + interval '9 hours',
      "updatedAt" = "updatedAt" + interval '9 hours';
  END IF;

  IF to_regclass('public.contractors') IS NOT NULL THEN
    UPDATE "contractors" SET
      "createdAt" = "createdAt" + interval '9 hours',
      "updatedAt" = "updatedAt" + interval '9 hours';
  END IF;

  IF to_regclass('public.contracts') IS NOT NULL THEN
    UPDATE "contracts" SET
      "startDate" = "startDate" + interval '9 hours',
      "endDate" = "endDate" + interval '9 hours',
      "actualStartDate" = CASE WHEN "actualStartDate" IS NULL THEN NULL ELSE "actualStartDate" + interval '9 hours' END,
      "actualEndDate" = CASE WHEN "actualEndDate" IS NULL THEN NULL ELSE "actualEndDate" + interval '9 hours' END,
      "createdAt" = "createdAt" + interval '9 hours',
      "updatedAt" = "updatedAt" + interval '9 hours';
  END IF;

  IF to_regclass('public.major_categories') IS NOT NULL THEN
    UPDATE "major_categories" SET
      "createdAt" = "createdAt" + interval '9 hours',
      "updatedAt" = "updatedAt" + interval '9 hours';
  END IF;

  IF to_regclass('public.media_files') IS NOT NULL THEN
    UPDATE "media_files" SET
      "createdAt" = "createdAt" + interval '9 hours',
      "updatedAt" = "updatedAt" + interval '9 hours';
  END IF;

  IF to_regclass('public.mid_categories') IS NOT NULL THEN
    UPDATE "mid_categories" SET
      "createdAt" = "createdAt" + interval '9 hours',
      "updatedAt" = "updatedAt" + interval '9 hours';
  END IF;

  IF to_regclass('public.notifications') IS NOT NULL THEN
    UPDATE "notifications" SET
      "readAt" = CASE WHEN "readAt" IS NULL THEN NULL ELSE "readAt" + interval '9 hours' END,
      "createdAt" = "createdAt" + interval '9 hours';
  END IF;

  IF to_regclass('public.portfolios') IS NOT NULL THEN
    UPDATE "portfolios" SET
      "createdAt" = "createdAt" + interval '9 hours',
      "updatedAt" = "updatedAt" + interval '9 hours';
  END IF;

  IF to_regclass('public.qa_items') IS NOT NULL THEN
    UPDATE "qa_items" SET
      "createdAt" = "createdAt" + interval '9 hours',
      "updatedAt" = "updatedAt" + interval '9 hours';
  END IF;

  IF to_regclass('public.quote_requests') IS NOT NULL THEN
    UPDATE "quote_requests" SET
      "createdAt" = "createdAt" + interval '9 hours',
      "updatedAt" = "updatedAt" + interval '9 hours';
  END IF;

  IF to_regclass('public.quotes') IS NOT NULL THEN
    UPDATE "quotes" SET
      "startDate" = CASE WHEN "startDate" IS NULL THEN NULL ELSE "startDate" + interval '9 hours' END,
      "endDate" = CASE WHEN "endDate" IS NULL THEN NULL ELSE "endDate" + interval '9 hours' END,
      "validUntil" = CASE WHEN "validUntil" IS NULL THEN NULL ELSE "validUntil" + interval '9 hours' END,
      "createdAt" = "createdAt" + interval '9 hours',
      "updatedAt" = "updatedAt" + interval '9 hours';
  END IF;

  IF to_regclass('public.reviews') IS NOT NULL THEN
    UPDATE "reviews" SET
      "contractorReplyDate" = CASE WHEN "contractorReplyDate" IS NULL THEN NULL ELSE "contractorReplyDate" + interval '9 hours' END,
      "createdAt" = "createdAt" + interval '9 hours',
      "updatedAt" = "updatedAt" + interval '9 hours';
  END IF;

  IF to_regclass('public.ux_companies') IS NOT NULL THEN
    UPDATE "ux_companies" SET
      "createdAt" = "createdAt" + interval '9 hours',
      "updatedAt" = "updatedAt" + interval '9 hours';
  END IF;

  IF to_regclass('public.ux_company_detail_reports') IS NOT NULL THEN
    UPDATE "ux_company_detail_reports" SET
      "createdAt" = "createdAt" + interval '9 hours',
      "updatedAt" = "updatedAt" + interval '9 hours';
  END IF;

  IF to_regclass('public.ux_evaluation_requests') IS NOT NULL THEN
    UPDATE "ux_evaluation_requests" SET
      "createdAt" = "createdAt" + interval '9 hours',
      "updatedAt" = "updatedAt" + interval '9 hours';
  END IF;

  IF to_regclass('public.ux_groups') IS NOT NULL THEN
    UPDATE "ux_groups" SET
      "createdAt" = "createdAt" + interval '9 hours',
      "updatedAt" = "updatedAt" + interval '9 hours';
  END IF;

  IF to_regclass('public.ux_member_company_visits') IS NOT NULL THEN
    UPDATE "ux_member_company_visits" SET
      "lastVisitedAt" = "lastVisitedAt" + interval '9 hours',
      "createdAt" = "createdAt" + interval '9 hours',
      "updatedAt" = "updatedAt" + interval '9 hours';
  END IF;

  IF to_regclass('public.ux_member_homepage_preferences') IS NOT NULL THEN
    UPDATE "ux_member_homepage_preferences" SET
      "createdAt" = "createdAt" + interval '9 hours',
      "updatedAt" = "updatedAt" + interval '9 hours';
  END IF;

  IF to_regclass('public.ux_payment_events') IS NOT NULL THEN
    UPDATE "ux_payment_events" SET
      "createdAt" = "createdAt" + interval '9 hours';
  END IF;

  IF to_regclass('public.ux_payments') IS NOT NULL THEN
    UPDATE "ux_payments" SET
      "createdAt" = "createdAt" + interval '9 hours',
      "updatedAt" = "updatedAt" + interval '9 hours',
      "paidAt" = CASE WHEN "paidAt" IS NULL THEN NULL ELSE "paidAt" + interval '9 hours' END,
      "abortedAt" = CASE WHEN "abortedAt" IS NULL THEN NULL ELSE "abortedAt" + interval '9 hours' END;
  END IF;
END $$;--> statement-breakpoint
ALTER TABLE IF EXISTS "admins" ALTER COLUMN "createdAt" SET DEFAULT timezone('Asia/Seoul', now());--> statement-breakpoint
ALTER TABLE IF EXISTS "admins" ALTER COLUMN "updatedAt" SET DEFAULT timezone('Asia/Seoul', now());--> statement-breakpoint
ALTER TABLE IF EXISTS "commissions" ALTER COLUMN "createdAt" SET DEFAULT timezone('Asia/Seoul', now());--> statement-breakpoint
ALTER TABLE IF EXISTS "commissions" ALTER COLUMN "updatedAt" SET DEFAULT timezone('Asia/Seoul', now());--> statement-breakpoint
ALTER TABLE IF EXISTS "construction_records" ALTER COLUMN "createdAt" SET DEFAULT timezone('Asia/Seoul', now());--> statement-breakpoint
ALTER TABLE IF EXISTS "construction_records" ALTER COLUMN "updatedAt" SET DEFAULT timezone('Asia/Seoul', now());--> statement-breakpoint
ALTER TABLE IF EXISTS "contractors" ALTER COLUMN "createdAt" SET DEFAULT timezone('Asia/Seoul', now());--> statement-breakpoint
ALTER TABLE IF EXISTS "contractors" ALTER COLUMN "updatedAt" SET DEFAULT timezone('Asia/Seoul', now());--> statement-breakpoint
ALTER TABLE IF EXISTS "contracts" ALTER COLUMN "createdAt" SET DEFAULT timezone('Asia/Seoul', now());--> statement-breakpoint
ALTER TABLE IF EXISTS "contracts" ALTER COLUMN "updatedAt" SET DEFAULT timezone('Asia/Seoul', now());--> statement-breakpoint
ALTER TABLE IF EXISTS "major_categories" ALTER COLUMN "createdAt" SET DEFAULT timezone('Asia/Seoul', now());--> statement-breakpoint
ALTER TABLE IF EXISTS "major_categories" ALTER COLUMN "updatedAt" SET DEFAULT timezone('Asia/Seoul', now());--> statement-breakpoint
ALTER TABLE IF EXISTS "media_files" ALTER COLUMN "createdAt" SET DEFAULT timezone('Asia/Seoul', now());--> statement-breakpoint
ALTER TABLE IF EXISTS "media_files" ALTER COLUMN "updatedAt" SET DEFAULT timezone('Asia/Seoul', now());--> statement-breakpoint
ALTER TABLE IF EXISTS "mid_categories" ALTER COLUMN "createdAt" SET DEFAULT timezone('Asia/Seoul', now());--> statement-breakpoint
ALTER TABLE IF EXISTS "mid_categories" ALTER COLUMN "updatedAt" SET DEFAULT timezone('Asia/Seoul', now());--> statement-breakpoint
ALTER TABLE IF EXISTS "notifications" ALTER COLUMN "createdAt" SET DEFAULT timezone('Asia/Seoul', now());--> statement-breakpoint
ALTER TABLE IF EXISTS "portfolios" ALTER COLUMN "createdAt" SET DEFAULT timezone('Asia/Seoul', now());--> statement-breakpoint
ALTER TABLE IF EXISTS "portfolios" ALTER COLUMN "updatedAt" SET DEFAULT timezone('Asia/Seoul', now());--> statement-breakpoint
ALTER TABLE IF EXISTS "qa_items" ALTER COLUMN "createdAt" SET DEFAULT timezone('Asia/Seoul', now());--> statement-breakpoint
ALTER TABLE IF EXISTS "qa_items" ALTER COLUMN "updatedAt" SET DEFAULT timezone('Asia/Seoul', now());--> statement-breakpoint
ALTER TABLE IF EXISTS "quote_requests" ALTER COLUMN "createdAt" SET DEFAULT timezone('Asia/Seoul', now());--> statement-breakpoint
ALTER TABLE IF EXISTS "quote_requests" ALTER COLUMN "updatedAt" SET DEFAULT timezone('Asia/Seoul', now());--> statement-breakpoint
ALTER TABLE IF EXISTS "quotes" ALTER COLUMN "createdAt" SET DEFAULT timezone('Asia/Seoul', now());--> statement-breakpoint
ALTER TABLE IF EXISTS "quotes" ALTER COLUMN "updatedAt" SET DEFAULT timezone('Asia/Seoul', now());--> statement-breakpoint
ALTER TABLE IF EXISTS "reviews" ALTER COLUMN "createdAt" SET DEFAULT timezone('Asia/Seoul', now());--> statement-breakpoint
ALTER TABLE IF EXISTS "reviews" ALTER COLUMN "updatedAt" SET DEFAULT timezone('Asia/Seoul', now());--> statement-breakpoint
ALTER TABLE IF EXISTS "ux_companies" ALTER COLUMN "createdAt" SET DEFAULT timezone('Asia/Seoul', now());--> statement-breakpoint
ALTER TABLE IF EXISTS "ux_companies" ALTER COLUMN "updatedAt" SET DEFAULT timezone('Asia/Seoul', now());--> statement-breakpoint
ALTER TABLE IF EXISTS "ux_company_detail_reports" ALTER COLUMN "createdAt" SET DEFAULT timezone('Asia/Seoul', now());--> statement-breakpoint
ALTER TABLE IF EXISTS "ux_company_detail_reports" ALTER COLUMN "updatedAt" SET DEFAULT timezone('Asia/Seoul', now());--> statement-breakpoint
ALTER TABLE IF EXISTS "ux_evaluation_requests" ALTER COLUMN "createdAt" SET DEFAULT timezone('Asia/Seoul', now());--> statement-breakpoint
ALTER TABLE IF EXISTS "ux_evaluation_requests" ALTER COLUMN "updatedAt" SET DEFAULT timezone('Asia/Seoul', now());--> statement-breakpoint
ALTER TABLE IF EXISTS "ux_groups" ALTER COLUMN "createdAt" SET DEFAULT timezone('Asia/Seoul', now());--> statement-breakpoint
ALTER TABLE IF EXISTS "ux_groups" ALTER COLUMN "updatedAt" SET DEFAULT timezone('Asia/Seoul', now());--> statement-breakpoint
ALTER TABLE IF EXISTS "ux_member_company_visits" ALTER COLUMN "lastVisitedAt" SET DEFAULT timezone('Asia/Seoul', now());--> statement-breakpoint
ALTER TABLE IF EXISTS "ux_member_company_visits" ALTER COLUMN "createdAt" SET DEFAULT timezone('Asia/Seoul', now());--> statement-breakpoint
ALTER TABLE IF EXISTS "ux_member_company_visits" ALTER COLUMN "updatedAt" SET DEFAULT timezone('Asia/Seoul', now());--> statement-breakpoint
ALTER TABLE IF EXISTS "ux_member_homepage_preferences" ALTER COLUMN "createdAt" SET DEFAULT timezone('Asia/Seoul', now());--> statement-breakpoint
ALTER TABLE IF EXISTS "ux_member_homepage_preferences" ALTER COLUMN "updatedAt" SET DEFAULT timezone('Asia/Seoul', now());--> statement-breakpoint
ALTER TABLE IF EXISTS "ux_payment_events" ALTER COLUMN "createdAt" SET DEFAULT timezone('Asia/Seoul', now());--> statement-breakpoint
ALTER TABLE IF EXISTS "ux_payments" ALTER COLUMN "createdAt" SET DEFAULT timezone('Asia/Seoul', now());--> statement-breakpoint
ALTER TABLE IF EXISTS "ux_payments" ALTER COLUMN "updatedAt" SET DEFAULT timezone('Asia/Seoul', now());
