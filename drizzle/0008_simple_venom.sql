ALTER TABLE "quote_requests" ALTER COLUMN "clerkUserId" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "quote_requests" ADD COLUMN "requesterName" varchar(100) NOT NULL;--> statement-breakpoint
ALTER TABLE "quote_requests" ADD COLUMN "requesterPhone" varchar(20) NOT NULL;--> statement-breakpoint
ALTER TABLE "quote_requests" ADD COLUMN "requesterEmail" varchar(255);--> statement-breakpoint
ALTER TABLE "quote_requests" ADD COLUMN "projectName" varchar(100) NOT NULL;--> statement-breakpoint
ALTER TABLE "quote_requests" ADD COLUMN "siteLocation" varchar(100) NOT NULL;--> statement-breakpoint
ALTER TABLE "quote_requests" ADD COLUMN "constructionPeriod" varchar(100) NOT NULL;--> statement-breakpoint
ALTER TABLE "quote_requests" ADD COLUMN "constructionScope" text NOT NULL;--> statement-breakpoint
ALTER TABLE "quote_requests" ADD COLUMN "constructionVolume" text NOT NULL;--> statement-breakpoint
ALTER TABLE "quote_requests" ADD COLUMN "insulationMaterial" text;--> statement-breakpoint
ALTER TABLE "quote_requests" DROP COLUMN "title";--> statement-breakpoint
ALTER TABLE "quote_requests" DROP COLUMN "description";--> statement-breakpoint
ALTER TABLE "quote_requests" DROP COLUMN "location";--> statement-breakpoint
ALTER TABLE "quote_requests" DROP COLUMN "serviceType";--> statement-breakpoint
ALTER TABLE "quote_requests" DROP COLUMN "budget";--> statement-breakpoint
ALTER TABLE "quote_requests" DROP COLUMN "preferredStartDate";--> statement-breakpoint
ALTER TABLE "quote_requests" DROP COLUMN "preferredEndDate";--> statement-breakpoint
ALTER TABLE "quote_requests" DROP COLUMN "urgency";--> statement-breakpoint
ALTER TABLE "quote_requests" DROP COLUMN "projectSize";--> statement-breakpoint
ALTER TABLE "quote_requests" DROP COLUMN "photos";