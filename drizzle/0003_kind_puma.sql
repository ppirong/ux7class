CREATE TABLE "contractor_media" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "contractor_media_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"contractorId" integer NOT NULL,
	"fileName" varchar(255) NOT NULL,
	"originalFileName" varchar(255) NOT NULL,
	"filePath" varchar(500) NOT NULL,
	"fileSize" integer NOT NULL,
	"mimeType" varchar(100) NOT NULL,
	"type" varchar(20) NOT NULL,
	"isPublic" boolean DEFAULT true,
	"displayOrder" integer DEFAULT 0,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "contractor_media" ADD CONSTRAINT "contractor_media_contractorId_contractors_id_fk" FOREIGN KEY ("contractorId") REFERENCES "public"."contractors"("id") ON DELETE cascade ON UPDATE no action;