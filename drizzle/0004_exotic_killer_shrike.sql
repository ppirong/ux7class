CREATE TABLE "media_files" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "media_files_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"contractorId" integer NOT NULL,
	"originalFileName" varchar(255) NOT NULL,
	"fileName" varchar(255) NOT NULL,
	"filePath" varchar(500) NOT NULL,
	"fileSize" integer NOT NULL,
	"mimeType" varchar(100) NOT NULL,
	"type" varchar(20) NOT NULL,
	"category" varchar(50) DEFAULT 'gallery',
	"width" integer,
	"height" integer,
	"duration" integer,
	"thumbnailPath" varchar(500),
	"description" text,
	"tags" json,
	"isPublic" boolean DEFAULT true,
	"displayOrder" integer DEFAULT 0,
	"portfolioId" integer,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
DROP TABLE "contractor_media" CASCADE;--> statement-breakpoint
ALTER TABLE "media_files" ADD CONSTRAINT "media_files_contractorId_contractors_id_fk" FOREIGN KEY ("contractorId") REFERENCES "public"."contractors"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "media_files" ADD CONSTRAINT "media_files_portfolioId_portfolios_id_fk" FOREIGN KEY ("portfolioId") REFERENCES "public"."portfolios"("id") ON DELETE no action ON UPDATE no action;