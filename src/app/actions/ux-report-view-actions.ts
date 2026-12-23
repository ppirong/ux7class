"use server"

import { z } from "zod"
import { revalidatePath, revalidateTag } from "next/cache"
import { getHomepageUxCompanyById, incrementUxCompanyViewCount } from "@/db/queries/ux-companies"
import { incrementMemberCompanyVisit } from "@/db/queries/ux-member-company-visits"
import { HOMEPAGE_PUBLIC_CACHE_TAG } from "@/lib/homepage-cache"
import { getOptionalMemberId } from "@/lib/member-auth"

const RecordUxReportViewSchema = z.object({
  companyId: z.coerce.number().int().positive(),
})

export async function recordUxReportViewAction(companyId: number): Promise<void> {
  const input = RecordUxReportViewSchema.parse({ companyId })
  const company = await getHomepageUxCompanyById(input.companyId)
  if (!company) {
    return
  }

  await incrementUxCompanyViewCount(company.id)

  const userId = await getOptionalMemberId()
  if (userId) {
    await incrementMemberCompanyVisit(userId, company.id)
  }

  revalidatePath("/")
  revalidateTag(HOMEPAGE_PUBLIC_CACHE_TAG)
}
