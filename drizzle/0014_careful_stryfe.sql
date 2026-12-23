CREATE TABLE "ux_payment_events" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "ux_payment_events_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"paymentId" integer NOT NULL,
	"clerkUserId" varchar(255) NOT NULL,
	"userName" varchar(255) NOT NULL,
	"eventType" varchar(50) NOT NULL,
	"amount" integer NOT NULL,
	"failReason" text,
	"createdAt" timestamp DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "ux_payments" ALTER COLUMN "status" SET DEFAULT 'requested';--> statement-breakpoint
ALTER TABLE "ux_payments" ALTER COLUMN "paidAt" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "ux_payments" ALTER COLUMN "paidAt" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "ux_payments" ADD COLUMN "userName" varchar(255) DEFAULT '' NOT NULL;--> statement-breakpoint
ALTER TABLE "ux_payments" ADD COLUMN "reportType" varchar(50) DEFAULT 'detail' NOT NULL;--> statement-breakpoint
ALTER TABLE "ux_payments" ADD COLUMN "payappMulNo" varchar(50);--> statement-breakpoint
ALTER TABLE "ux_payments" ADD COLUMN "payappPayUrl" varchar(1000);--> statement-breakpoint
ALTER TABLE "ux_payments" ADD COLUMN "payState" integer;--> statement-breakpoint
ALTER TABLE "ux_payments" ADD COLUMN "failReason" text;--> statement-breakpoint
ALTER TABLE "ux_payments" ADD COLUMN "recvPhone" varchar(20);--> statement-breakpoint
ALTER TABLE "ux_payments" ADD COLUMN "updatedAt" timestamp DEFAULT now() NOT NULL;--> statement-breakpoint
ALTER TABLE "ux_payments" ADD COLUMN "abortedAt" timestamp;--> statement-breakpoint
ALTER TABLE "ux_payment_events" ADD CONSTRAINT "ux_payment_events_paymentId_ux_payments_id_fk" FOREIGN KEY ("paymentId") REFERENCES "public"."ux_payments"("id") ON DELETE no action ON UPDATE no action;
