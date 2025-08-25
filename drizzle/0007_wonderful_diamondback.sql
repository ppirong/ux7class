CREATE TABLE "construction_records" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "construction_records_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"contractorId" integer NOT NULL,
	"constructionYear" integer NOT NULL,
	"siteName" varchar(500) NOT NULL,
	"scope" varchar(500) NOT NULL,
	"displayOrder" integer DEFAULT 0,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "construction_records" ADD CONSTRAINT "construction_records_contractorId_contractors_id_fk" FOREIGN KEY ("contractorId") REFERENCES "public"."contractors"("id") ON DELETE no action ON UPDATE no action;