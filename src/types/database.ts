import type { InferSelectModel } from "drizzle-orm"
import {
  admins,
  majorCategories,
  midCategories,
  uxCompanies,
  uxCompanyDetailReports,
  uxEvaluationRequests,
  uxGroups,
  uxEvaluationStories,
  uxMemberCompanyVisits,
  uxMemberHomepagePreferences,
  uxMemberReportDownloads,
  uxMemberStoryPreferences,
  uxPaymentEvents,
  uxPayments,
} from "@/db/schema"

export type Admin = InferSelectModel<typeof admins>
export type MajorCategory = InferSelectModel<typeof majorCategories>
export type MidCategory = InferSelectModel<typeof midCategories>
export type UxGroup = InferSelectModel<typeof uxGroups>
export type UxCompany = InferSelectModel<typeof uxCompanies>
export type UxCompanyDetailReport = InferSelectModel<typeof uxCompanyDetailReports>
export type UxPayment = InferSelectModel<typeof uxPayments>
export type UxPaymentEvent = InferSelectModel<typeof uxPaymentEvents>
export type UxEvaluationRequest = InferSelectModel<typeof uxEvaluationRequests>
export type UxMemberHomepagePreference = InferSelectModel<typeof uxMemberHomepagePreferences>
export type UxMemberCompanyVisit = InferSelectModel<typeof uxMemberCompanyVisits>
export type UxMemberReportDownload = InferSelectModel<typeof uxMemberReportDownloads>
export type UxEvaluationStory = InferSelectModel<typeof uxEvaluationStories>
export type UxMemberStoryPreference = InferSelectModel<typeof uxMemberStoryPreferences>
