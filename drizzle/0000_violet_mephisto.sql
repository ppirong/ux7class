CREATE TABLE "commissions" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "commissions_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"contractId" integer NOT NULL,
	"contractorId" integer NOT NULL,
	"contractAmount" numeric(10, 2) NOT NULL,
	"commissionRate" numeric(5, 4) DEFAULT '0.1500',
	"commissionAmount" numeric(10, 2) NOT NULL,
	"status" varchar(50) DEFAULT 'pending',
	"dueDate" timestamp NOT NULL,
	"paidDate" timestamp,
	"paymentMethod" varchar(50),
	"transactionId" varchar(255),
	"notes" text,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "contractors" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "contractors_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"clerkUserId" varchar(255) NOT NULL,
	"businessName" varchar(255) NOT NULL,
	"description" text,
	"location" varchar(255) NOT NULL,
	"serviceRadius" integer DEFAULT 50,
	"phone" varchar(20),
	"totalExperience" integer,
	"employeeCount" integer DEFAULT 1,
	"contactHours" varchar(100),
	"isVerified" boolean DEFAULT false,
	"hasBusinessLicense" boolean DEFAULT false,
	"hasSumgoPayVerification" boolean DEFAULT false,
	"isRocketResponse" boolean DEFAULT false,
	"totalJobs" integer DEFAULT 0,
	"averageRating" numeric(3, 2) DEFAULT '0.00',
	"totalReviews" integer DEFAULT 0,
	"responseTimeHours" integer DEFAULT 24,
	"completionRate" integer DEFAULT 0,
	"rehireRate" integer DEFAULT 0,
	"acceptsCard" boolean DEFAULT false,
	"acceptsTransfer" boolean DEFAULT false,
	"acceptsCash" boolean DEFAULT false,
	"acceptsSumgoPay" boolean DEFAULT false,
	"canIssueTaxInvoice" boolean DEFAULT false,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "contractors_clerkUserId_unique" UNIQUE("clerkUserId")
);
--> statement-breakpoint
CREATE TABLE "contracts" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "contracts_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"quoteId" integer NOT NULL,
	"contractorId" integer NOT NULL,
	"customerClerkUserId" varchar(255) NOT NULL,
	"contractNumber" varchar(100) NOT NULL,
	"totalAmount" numeric(10, 2) NOT NULL,
	"startDate" timestamp NOT NULL,
	"endDate" timestamp NOT NULL,
	"actualStartDate" timestamp,
	"actualEndDate" timestamp,
	"paymentMethod" varchar(50) NOT NULL,
	"paymentStatus" varchar(50) DEFAULT 'pending',
	"status" varchar(50) DEFAULT 'active',
	"completionPercentage" integer DEFAULT 0,
	"terms" text,
	"warrantyPeriod" integer DEFAULT 24,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL,
	CONSTRAINT "contracts_contractNumber_unique" UNIQUE("contractNumber")
);
--> statement-breakpoint
CREATE TABLE "notifications" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "notifications_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"recipientClerkUserId" varchar(255) NOT NULL,
	"type" varchar(100) NOT NULL,
	"title" varchar(255) NOT NULL,
	"message" text NOT NULL,
	"relatedId" integer,
	"relatedType" varchar(100),
	"isRead" boolean DEFAULT false,
	"readAt" timestamp,
	"createdAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "portfolios" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "portfolios_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"contractorId" integer NOT NULL,
	"title" varchar(255) NOT NULL,
	"description" text,
	"serviceType" varchar(100) NOT NULL,
	"projectDuration" integer,
	"projectCost" numeric(10, 2),
	"location" varchar(255),
	"images" json,
	"videos" json,
	"customerSatisfaction" integer,
	"customerTestimonial" text,
	"isPublic" boolean DEFAULT true,
	"featuredOrder" integer DEFAULT 0,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "qa_items" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "qa_items_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"contractorId" integer NOT NULL,
	"question" text NOT NULL,
	"answer" text NOT NULL,
	"category" varchar(100),
	"displayOrder" integer DEFAULT 0,
	"isPublic" boolean DEFAULT true,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "quote_requests" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "quote_requests_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"clerkUserId" varchar(255) NOT NULL,
	"title" varchar(255) NOT NULL,
	"description" text NOT NULL,
	"location" varchar(255) NOT NULL,
	"serviceType" varchar(100) NOT NULL,
	"budget" numeric(10, 2),
	"preferredStartDate" timestamp,
	"preferredEndDate" timestamp,
	"urgency" varchar(50) DEFAULT 'normal',
	"projectSize" varchar(100),
	"specialRequirements" text,
	"photos" json,
	"status" varchar(50) DEFAULT 'active',
	"viewCount" integer DEFAULT 0,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "quotes" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "quotes_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"contractorId" integer NOT NULL,
	"quoteRequestId" integer,
	"customerClerkUserId" varchar(255) NOT NULL,
	"title" varchar(255) NOT NULL,
	"description" text NOT NULL,
	"totalAmount" numeric(10, 2) NOT NULL,
	"materialCost" numeric(10, 2),
	"laborCost" numeric(10, 2),
	"additionalCost" numeric(10, 2),
	"estimatedDuration" integer,
	"startDate" timestamp,
	"endDate" timestamp,
	"warrantyPeriod" integer DEFAULT 24,
	"warrantyDescription" text,
	"status" varchar(50) DEFAULT 'sent',
	"validUntil" timestamp,
	"specialTerms" text,
	"attachments" json,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "reviews" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "reviews_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"contractorId" integer NOT NULL,
	"customerClerkUserId" varchar(255) NOT NULL,
	"contractId" integer,
	"rating" numeric(3, 2) NOT NULL,
	"title" varchar(255),
	"content" text NOT NULL,
	"qualityRating" integer,
	"priceRating" integer,
	"timelinessRating" integer,
	"communicationRating" integer,
	"recommendationTags" json,
	"photos" json,
	"isVerifiedPurchase" boolean DEFAULT false,
	"serviceType" varchar(100),
	"helpfulCount" integer DEFAULT 0,
	"contractorReply" text,
	"contractorReplyDate" timestamp,
	"isPublic" boolean DEFAULT true,
	"createdAt" timestamp DEFAULT now() NOT NULL,
	"updatedAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "commissions" ADD CONSTRAINT "commissions_contractId_contracts_id_fk" FOREIGN KEY ("contractId") REFERENCES "public"."contracts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "commissions" ADD CONSTRAINT "commissions_contractorId_contractors_id_fk" FOREIGN KEY ("contractorId") REFERENCES "public"."contractors"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "contracts" ADD CONSTRAINT "contracts_quoteId_quotes_id_fk" FOREIGN KEY ("quoteId") REFERENCES "public"."quotes"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "contracts" ADD CONSTRAINT "contracts_contractorId_contractors_id_fk" FOREIGN KEY ("contractorId") REFERENCES "public"."contractors"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "portfolios" ADD CONSTRAINT "portfolios_contractorId_contractors_id_fk" FOREIGN KEY ("contractorId") REFERENCES "public"."contractors"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "qa_items" ADD CONSTRAINT "qa_items_contractorId_contractors_id_fk" FOREIGN KEY ("contractorId") REFERENCES "public"."contractors"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "quotes" ADD CONSTRAINT "quotes_contractorId_contractors_id_fk" FOREIGN KEY ("contractorId") REFERENCES "public"."contractors"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "quotes" ADD CONSTRAINT "quotes_quoteRequestId_quote_requests_id_fk" FOREIGN KEY ("quoteRequestId") REFERENCES "public"."quote_requests"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "reviews" ADD CONSTRAINT "reviews_contractorId_contractors_id_fk" FOREIGN KEY ("contractorId") REFERENCES "public"."contractors"("id") ON DELETE no action ON UPDATE no action;