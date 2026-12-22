CREATE TABLE "ux_member_company_visits" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "ux_member_company_visits_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"clerkUserId" varchar(255) NOT NULL,
	"companyId" integer NOT NULL,
	"visitCount" integer DEFAULT 1 NOT NULL,
	"lastVisitedAt" timestamp DEFAULT now() NOT NULL,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "ux_member_company_visits_clerkUserId_companyId_unique" UNIQUE("clerkUserId","companyId")
);
--> statement-breakpoint
ALTER TABLE "ux_member_company_visits" ADD CONSTRAINT "ux_member_company_visits_companyId_ux_companies_id_fk" FOREIGN KEY ("companyId") REFERENCES "public"."ux_companies"("id") ON DELETE no action ON UPDATE no action;