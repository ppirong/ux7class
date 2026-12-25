CREATE TABLE "ux_member_report_downloads" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "ux_member_report_downloads_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"clerkUserId" varchar(255) NOT NULL,
	"companyId" integer NOT NULL,
	"reportType" varchar(50) NOT NULL,
	"detailReportId" integer DEFAULT 0 NOT NULL,
	"createdAt" timestamp DEFAULT timezone('Asia/Seoul', now()) NOT NULL,
	"updatedAt" timestamp DEFAULT timezone('Asia/Seoul', now()) NOT NULL,
	CONSTRAINT "ux_member_report_downloads_user_report_unique" UNIQUE("clerkUserId","companyId","reportType","detailReportId")
);
--> statement-breakpoint
ALTER TABLE "ux_companies" ADD COLUMN "summaryDownloadCount" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "ux_companies" ADD COLUMN "detailDownloadCount" integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE "ux_member_report_downloads" ADD CONSTRAINT "ux_member_report_downloads_companyId_ux_companies_id_fk" FOREIGN KEY ("companyId") REFERENCES "public"."ux_companies"("id") ON DELETE no action ON UPDATE no action;