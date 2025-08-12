import { relations } from "drizzle-orm/relations";
import { quotes, contracts, contractors, qaItems, portfolios, commissions, reviews, quoteRequests, mediaFiles } from "./schema";

export const contractsRelations = relations(contracts, ({one, many}) => ({
	quote: one(quotes, {
		fields: [contracts.quoteId],
		references: [quotes.id]
	}),
	contractor: one(contractors, {
		fields: [contracts.contractorId],
		references: [contractors.id]
	}),
	commissions: many(commissions),
}));

export const quotesRelations = relations(quotes, ({one, many}) => ({
	contracts: many(contracts),
	contractor: one(contractors, {
		fields: [quotes.contractorId],
		references: [contractors.id]
	}),
	quoteRequest: one(quoteRequests, {
		fields: [quotes.quoteRequestId],
		references: [quoteRequests.id]
	}),
}));

export const contractorsRelations = relations(contractors, ({many}) => ({
	contracts: many(contracts),
	qaItems: many(qaItems),
	portfolios: many(portfolios),
	commissions: many(commissions),
	reviews: many(reviews),
	quotes: many(quotes),
	mediaFiles: many(mediaFiles),
}));

export const qaItemsRelations = relations(qaItems, ({one}) => ({
	contractor: one(contractors, {
		fields: [qaItems.contractorId],
		references: [contractors.id]
	}),
}));

export const portfoliosRelations = relations(portfolios, ({one, many}) => ({
	contractor: one(contractors, {
		fields: [portfolios.contractorId],
		references: [contractors.id]
	}),
	mediaFiles: many(mediaFiles),
}));

export const commissionsRelations = relations(commissions, ({one}) => ({
	contract: one(contracts, {
		fields: [commissions.contractId],
		references: [contracts.id]
	}),
	contractor: one(contractors, {
		fields: [commissions.contractorId],
		references: [contractors.id]
	}),
}));

export const reviewsRelations = relations(reviews, ({one}) => ({
	contractor: one(contractors, {
		fields: [reviews.contractorId],
		references: [contractors.id]
	}),
}));

export const quoteRequestsRelations = relations(quoteRequests, ({many}) => ({
	quotes: many(quotes),
}));

export const mediaFilesRelations = relations(mediaFiles, ({one}) => ({
	contractor: one(contractors, {
		fields: [mediaFiles.contractorId],
		references: [contractors.id]
	}),
	portfolio: one(portfolios, {
		fields: [mediaFiles.portfolioId],
		references: [portfolios.id]
	}),
}));