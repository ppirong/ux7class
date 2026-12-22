CREATE TABLE "ux_member_homepage_preferences" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "ux_member_homepage_preferences_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"clerkUserId" varchar(255) NOT NULL,
	"majorCategoryId" integer,
	"midCategoryId" integer,
	"sort" varchar(50) DEFAULT 'createdAt' NOT NULL,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "ux_member_homepage_preferences_clerkUserId_unique" UNIQUE("clerkUserId")
);
--> statement-breakpoint
ALTER TABLE "ux_member_homepage_preferences" ADD CONSTRAINT "ux_member_homepage_preferences_majorCategoryId_major_categories_id_fk" FOREIGN KEY ("majorCategoryId") REFERENCES "public"."major_categories"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ux_member_homepage_preferences" ADD CONSTRAINT "ux_member_homepage_preferences_midCategoryId_mid_categories_id_fk" FOREIGN KEY ("midCategoryId") REFERENCES "public"."mid_categories"("id") ON DELETE no action ON UPDATE no action;
