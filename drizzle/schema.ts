import { pgTable, foreignKey, unique, integer, varchar, numeric, timestamp, text, boolean, json } from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"



export const contracts = pgTable("contracts", {
	id: integer().primaryKey().generatedAlwaysAsIdentity({ name: "contracts_id_seq", startWith: 1, increment: 1, minValue: 1, maxValue: 2147483647, cache: 1 }),
	quoteId: integer().notNull(),
	contractorId: integer().notNull(),
	customerClerkUserId: varchar({ length: 255 }).notNull(),
	contractNumber: varchar({ length: 100 }).notNull(),
	totalAmount: numeric({ precision: 10, scale:  2 }).notNull(),
	startDate: timestamp({ mode: 'string' }).notNull(),
	endDate: timestamp({ mode: 'string' }).notNull(),
	actualStartDate: timestamp({ mode: 'string' }),
	actualEndDate: timestamp({ mode: 'string' }),
	paymentMethod: varchar({ length: 50 }).notNull(),
	paymentStatus: varchar({ length: 50 }).default('pending'),
	status: varchar({ length: 50 }).default('active'),
	completionPercentage: integer().default(0),
	terms: text(),
	warrantyPeriod: integer().default(24),
	createdAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	foreignKey({
			columns: [table.quoteId],
			foreignColumns: [quotes.id],
			name: "contracts_quoteId_quotes_id_fk"
		}),
	foreignKey({
			columns: [table.contractorId],
			foreignColumns: [contractors.id],
			name: "contracts_contractorId_contractors_id_fk"
		}),
	unique("contracts_contractNumber_unique").on(table.contractNumber),
]);

export const qaItems = pgTable("qa_items", {
	id: integer().primaryKey().generatedAlwaysAsIdentity({ name: "qa_items_id_seq", startWith: 1, increment: 1, minValue: 1, maxValue: 2147483647, cache: 1 }),
	contractorId: integer().notNull(),
	question: text().notNull(),
	answer: text().notNull(),
	category: varchar({ length: 100 }),
	displayOrder: integer().default(0),
	isPublic: boolean().default(true),
	createdAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	foreignKey({
			columns: [table.contractorId],
			foreignColumns: [contractors.id],
			name: "qa_items_contractorId_contractors_id_fk"
		}),
]);

export const notifications = pgTable("notifications", {
	id: integer().primaryKey().generatedAlwaysAsIdentity({ name: "notifications_id_seq", startWith: 1, increment: 1, minValue: 1, maxValue: 2147483647, cache: 1 }),
	recipientClerkUserId: varchar({ length: 255 }).notNull(),
	type: varchar({ length: 100 }).notNull(),
	title: varchar({ length: 255 }).notNull(),
	message: text().notNull(),
	relatedId: integer(),
	relatedType: varchar({ length: 100 }),
	isRead: boolean().default(false),
	readAt: timestamp({ mode: 'string' }),
	createdAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
});

export const contractors = pgTable("contractors", {
	id: integer().primaryKey().generatedAlwaysAsIdentity({ name: "contractors_id_seq", startWith: 1, increment: 1, minValue: 1, maxValue: 2147483647, cache: 1 }),
	clerkUserId: varchar({ length: 255 }).notNull(),
	businessName: varchar({ length: 255 }).notNull(),
	description: text(),
	location: varchar({ length: 255 }).notNull(),
	serviceRadius: integer().default(50),
	phone: varchar({ length: 20 }),
	totalExperience: integer(),
	employeeCount: integer().default(1),
	contactHours: varchar({ length: 100 }),
	isVerified: boolean().default(false),
	hasBusinessLicense: boolean().default(false),
	hasSumgoPayVerification: boolean().default(false),
	isRocketResponse: boolean().default(false),
	totalJobs: integer().default(0),
	averageRating: numeric({ precision: 3, scale:  2 }).default('0.00'),
	totalReviews: integer().default(0),
	responseTimeHours: integer().default(24),
	completionRate: integer().default(0),
	rehireRate: integer().default(0),
	acceptsCard: boolean().default(false),
	acceptsTransfer: boolean().default(false),
	acceptsCash: boolean().default(false),
	acceptsSumgoPay: boolean().default(false),
	canIssueTaxInvoice: boolean().default(false),
	createdAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
	serviceDetails: text(),
	experienceDetails: text(),
}, (table) => [
	unique("contractors_clerkUserId_unique").on(table.clerkUserId),
]);

export const portfolios = pgTable("portfolios", {
	id: integer().primaryKey().generatedAlwaysAsIdentity({ name: "portfolios_id_seq", startWith: 1, increment: 1, minValue: 1, maxValue: 2147483647, cache: 1 }),
	contractorId: integer().notNull(),
	title: varchar({ length: 255 }).notNull(),
	description: text(),
	serviceType: varchar({ length: 100 }).notNull(),
	projectDuration: integer(),
	projectCost: numeric({ precision: 12, scale:  2 }),
	location: varchar({ length: 255 }),
	images: json(),
	videos: json(),
	customerSatisfaction: integer(),
	customerTestimonial: text(),
	isPublic: boolean().default(true),
	featuredOrder: integer().default(0),
	createdAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
	projectYear: integer(),
}, (table) => [
	foreignKey({
			columns: [table.contractorId],
			foreignColumns: [contractors.id],
			name: "portfolios_contractorId_contractors_id_fk"
		}),
]);

export const commissions = pgTable("commissions", {
	id: integer().primaryKey().generatedAlwaysAsIdentity({ name: "commissions_id_seq", startWith: 1, increment: 1, minValue: 1, maxValue: 2147483647, cache: 1 }),
	contractId: integer().notNull(),
	contractorId: integer().notNull(),
	contractAmount: numeric({ precision: 10, scale:  2 }).notNull(),
	commissionRate: numeric({ precision: 5, scale:  4 }).default('0.1500'),
	commissionAmount: numeric({ precision: 10, scale:  2 }).notNull(),
	status: varchar({ length: 50 }).default('pending'),
	dueDate: timestamp({ mode: 'string' }).notNull(),
	paidDate: timestamp({ mode: 'string' }),
	paymentMethod: varchar({ length: 50 }),
	transactionId: varchar({ length: 255 }),
	notes: text(),
	createdAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	foreignKey({
			columns: [table.contractId],
			foreignColumns: [contracts.id],
			name: "commissions_contractId_contracts_id_fk"
		}),
	foreignKey({
			columns: [table.contractorId],
			foreignColumns: [contractors.id],
			name: "commissions_contractorId_contractors_id_fk"
		}),
]);

export const reviews = pgTable("reviews", {
	id: integer().primaryKey().generatedAlwaysAsIdentity({ name: "reviews_id_seq", startWith: 1, increment: 1, minValue: 1, maxValue: 2147483647, cache: 1 }),
	contractorId: integer().notNull(),
	customerClerkUserId: varchar({ length: 255 }).notNull(),
	contractId: integer(),
	rating: numeric({ precision: 3, scale:  2 }).notNull(),
	title: varchar({ length: 255 }),
	content: text().notNull(),
	qualityRating: integer(),
	priceRating: integer(),
	timelinessRating: integer(),
	communicationRating: integer(),
	recommendationTags: json(),
	photos: json(),
	isVerifiedPurchase: boolean().default(false),
	serviceType: varchar({ length: 100 }),
	helpfulCount: integer().default(0),
	contractorReply: text(),
	contractorReplyDate: timestamp({ mode: 'string' }),
	isPublic: boolean().default(true),
	createdAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	foreignKey({
			columns: [table.contractorId],
			foreignColumns: [contractors.id],
			name: "reviews_contractorId_contractors_id_fk"
		}),
]);

export const quotes = pgTable("quotes", {
	id: integer().primaryKey().generatedAlwaysAsIdentity({ name: "quotes_id_seq", startWith: 1, increment: 1, minValue: 1, maxValue: 2147483647, cache: 1 }),
	contractorId: integer().notNull(),
	quoteRequestId: integer(),
	customerClerkUserId: varchar({ length: 255 }).notNull(),
	title: varchar({ length: 255 }).notNull(),
	description: text().notNull(),
	totalAmount: numeric({ precision: 10, scale:  2 }).notNull(),
	materialCost: numeric({ precision: 10, scale:  2 }),
	laborCost: numeric({ precision: 10, scale:  2 }),
	additionalCost: numeric({ precision: 10, scale:  2 }),
	estimatedDuration: integer(),
	startDate: timestamp({ mode: 'string' }),
	endDate: timestamp({ mode: 'string' }),
	warrantyPeriod: integer().default(24),
	warrantyDescription: text(),
	status: varchar({ length: 50 }).default('sent'),
	validUntil: timestamp({ mode: 'string' }),
	specialTerms: text(),
	attachments: json(),
	createdAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	foreignKey({
			columns: [table.contractorId],
			foreignColumns: [contractors.id],
			name: "quotes_contractorId_contractors_id_fk"
		}),
	foreignKey({
			columns: [table.quoteRequestId],
			foreignColumns: [quoteRequests.id],
			name: "quotes_quoteRequestId_quote_requests_id_fk"
		}),
]);

export const quoteRequests = pgTable("quote_requests", {
	id: integer().primaryKey().generatedAlwaysAsIdentity({ name: "quote_requests_id_seq", startWith: 1, increment: 1, minValue: 1, maxValue: 2147483647, cache: 1 }),
	clerkUserId: varchar({ length: 255 }).notNull(),
	title: varchar({ length: 255 }).notNull(),
	description: text().notNull(),
	location: varchar({ length: 255 }).notNull(),
	serviceType: varchar({ length: 100 }).notNull(),
	budget: numeric({ precision: 10, scale:  2 }),
	preferredStartDate: timestamp({ mode: 'string' }),
	preferredEndDate: timestamp({ mode: 'string' }),
	urgency: varchar({ length: 50 }).default('normal'),
	projectSize: varchar({ length: 100 }),
	specialRequirements: text(),
	photos: json(),
	status: varchar({ length: 50 }).default('active'),
	viewCount: integer().default(0),
	createdAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
});

export const mediaFiles = pgTable("media_files", {
	id: integer().primaryKey().generatedAlwaysAsIdentity({ name: "media_files_id_seq", startWith: 1, increment: 1, minValue: 1, maxValue: 2147483647, cache: 1 }),
	contractorId: integer().notNull(),
	fileName: varchar({ length: 255 }).notNull(),
	mimeType: varchar({ length: 100 }).notNull(),
	fileSize: integer().notNull(),
	filePath: varchar({ length: 500 }).notNull(),
	width: integer(),
	height: integer(),
	duration: integer(),
	category: varchar({ length: 50 }).default('gallery'),
	displayOrder: integer().default(0),
	description: text(),
	createdAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
	originalFileName: varchar({ length: 255 }).notNull(),
	type: varchar({ length: 20 }).notNull(),
	thumbnailPath: varchar({ length: 500 }),
	tags: json(),
	isPublic: boolean().default(true),
	portfolioId: integer(),
}, (table) => [
	foreignKey({
			columns: [table.contractorId],
			foreignColumns: [contractors.id],
			name: "media_files_contractorId_contractors_id_fk"
		}),
	foreignKey({
			columns: [table.portfolioId],
			foreignColumns: [portfolios.id],
			name: "media_files_portfolioId_portfolios_id_fk"
		}),
]);

export const constructionRecords = pgTable("construction_records", {
	id: integer().primaryKey().generatedAlwaysAsIdentity({ name: "construction_records_id_seq", startWith: 1, increment: 1, minValue: 1, maxValue: 2147483647, cache: 1 }),
	contractorId: integer().notNull(),
	constructionYear: integer().notNull(),
	siteName: varchar({ length: 500 }).notNull(),
	scope: varchar({ length: 500 }).notNull(),
	displayOrder: integer().default(0),
	createdAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
	updatedAt: timestamp({ mode: 'string' }).defaultNow().notNull(),
}, (table) => [
	foreignKey({
			columns: [table.contractorId],
			foreignColumns: [contractors.id],
			name: "construction_records_contractorId_contractors_id_fk"
		}),
]);
