CREATE TABLE "ux_evaluation_requests" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "ux_evaluation_requests_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"clerkUserId" varchar(255) NOT NULL,
	"requesterName" varchar(100) NOT NULL,
	"requesterPhone" varchar(20) NOT NULL,
	"requesterEmail" varchar(255) NOT NULL,
	"siteUrl" varchar(500) NOT NULL,
	"signupUrl" varchar(500) NOT NULL,
	"loginId" varchar(255) NOT NULL,
	"loginPassword" varchar(255) NOT NULL,
	"requestNotes" text,
	"status" varchar(50) DEFAULT 'pending_payment' NOT NULL,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL
);
