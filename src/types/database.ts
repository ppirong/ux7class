import type { InferSelectModel } from "drizzle-orm"
import {
  admins,
  majorCategories,
  midCategories,
  uxCompanies,
  uxEvaluationRequests,
  uxGroups,
  uxMemberCompanyVisits,
  uxMemberHomepagePreferences,
  uxPayments,
} from "@/db/schema"

export type Admin = InferSelectModel<typeof admins>
export type MajorCategory = InferSelectModel<typeof majorCategories>
export type MidCategory = InferSelectModel<typeof midCategories>
export type UxGroup = InferSelectModel<typeof uxGroups>
export type UxCompany = InferSelectModel<typeof uxCompanies>
export type UxPayment = InferSelectModel<typeof uxPayments>
export type UxEvaluationRequest = InferSelectModel<typeof uxEvaluationRequests>
export type UxMemberHomepagePreference = InferSelectModel<typeof uxMemberHomepagePreferences>
export type UxMemberCompanyVisit = InferSelectModel<typeof uxMemberCompanyVisits>
