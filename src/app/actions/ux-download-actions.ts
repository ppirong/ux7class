"use server"

import { z } from "zod"
import { revalidatePath, revalidateTag } from "next/cache"
import { HOMEPAGE_PUBLIC_CACHE_TAG } from "@/lib/homepage-cache"
import { auth } from "@clerk/nextjs/server"
import {
  getUxCompanyById,
  incrementUxCompanyDownloadCount,
  incrementUxCompanyViewCount,
} from "@/db/queries/ux-companies"
import { getPaidPaymentByUserAndCompany } from "@/db/queries/ux-payments"

const CompanyIdSchema = z.object({
  companyId: z.coerce.number().int().positive(),
})

export interface DownloadActionResult {
  success: boolean
  message: string
  url?: string
  fileName?: string
}

function isHomepageCompany(company: {
  showOnHomepage: boolean
  uxSummaryFileUrl: string | null
  uxDetailFileUrl: string | null
}): boolean {
  return Boolean(
    company.showOnHomepage &&
      company.uxSummaryFileUrl &&
      company.uxDetailFileUrl
  )
}

export async function downloadUxSummaryAction(
  companyId: number
): Promise<DownloadActionResult> {
  try {
    const input = CompanyIdSchema.parse({ companyId })
    const company = await getUxCompanyById(input.companyId)
    if (!company || !company.uxSummaryFileUrl) {
      return { success: false, message: "UX 평가 요약 파일을 찾을 수 없습니다." }
    }

    const { userId } = await auth()
    const paid = userId
      ? await getPaidPaymentByUserAndCompany(userId, company.id)
      : null

    if (!isHomepageCompany(company) && !paid) {
      return { success: false, message: "다운로드할 수 없는 보고서입니다." }
    }

    await incrementUxCompanyViewCount(company.id)
    await incrementUxCompanyDownloadCount(company.id)
    revalidatePath("/")
    revalidatePath("/dashboard")
    revalidateTag(HOMEPAGE_PUBLIC_CACHE_TAG)

    return {
      success: true,
      message: "다운로드를 시작합니다.",
      url: company.uxSummaryFileUrl,
      fileName: company.uxSummaryFileName ?? "ux-summary",
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : "요약 보고서 다운로드에 실패했습니다."
    return { success: false, message }
  }
}

export async function downloadUxImprovementAction(
  companyId: number
): Promise<DownloadActionResult> {
  try {
    const input = CompanyIdSchema.parse({ companyId })
    const { userId } = await auth()
    if (!userId) {
      return { success: false, message: "유료 보고서를 다운로드하려면 로그인이 필요합니다." }
    }

    const company = await getUxCompanyById(input.companyId)
    if (!company || !company.uxImprovementFileUrl) {
      return { success: false, message: "UX 개선 제안 보고서를 찾을 수 없습니다." }
    }

    const paid = await getPaidPaymentByUserAndCompany(userId, company.id)
    if (!paid) {
      return { success: false, message: "결제 후 개선 제안 보고서를 다운로드할 수 있습니다." }
    }

    await incrementUxCompanyViewCount(company.id)
    await incrementUxCompanyDownloadCount(company.id)
    revalidatePath("/")
    revalidatePath("/dashboard")
    revalidateTag(HOMEPAGE_PUBLIC_CACHE_TAG)
    revalidatePath(`/ux-report/${company.id}`)

    return {
      success: true,
      message: "다운로드를 시작합니다.",
      url: company.uxImprovementFileUrl,
      fileName: company.uxImprovementFileName ?? "ux-improvement-report",
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : "개선 제안 보고서 다운로드에 실패했습니다."
    return { success: false, message }
  }
}

export async function downloadUxDetailAction(
  companyId: number
): Promise<DownloadActionResult> {
  try {
    const input = CompanyIdSchema.parse({ companyId })
    const { userId } = await auth()
    if (!userId) {
      return { success: false, message: "유료 보고서를 다운로드하려면 로그인이 필요합니다." }
    }

    const company = await getUxCompanyById(input.companyId)
    if (!company || !company.uxDetailFileUrl) {
      return { success: false, message: "UX 평가 상세 보고서를 찾을 수 없습니다." }
    }

    const paid = await getPaidPaymentByUserAndCompany(userId, company.id)
    if (!paid) {
      return { success: false, message: "결제 후 상세 보고서를 다운로드할 수 있습니다." }
    }

    await incrementUxCompanyViewCount(company.id)
    await incrementUxCompanyDownloadCount(company.id)
    revalidatePath("/")
    revalidatePath("/dashboard")
    revalidateTag(HOMEPAGE_PUBLIC_CACHE_TAG)

    return {
      success: true,
      message: "다운로드를 시작합니다.",
      url: company.uxDetailFileUrl,
      fileName: company.uxDetailFileName ?? "ux-detail-report",
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : "상세 보고서 다운로드에 실패했습니다."
    return { success: false, message }
  }
}

export async function openUxPaymentDialogAction(
  companyId: number
): Promise<DownloadActionResult> {
  try {
    const input = CompanyIdSchema.parse({ companyId })
    const company = await getUxCompanyById(input.companyId)
    if (!company || !isHomepageCompany(company)) {
      return { success: false, message: "결제할 수 없는 보고서입니다." }
    }

    await incrementUxCompanyViewCount(company.id)
    revalidatePath("/")
    revalidateTag(HOMEPAGE_PUBLIC_CACHE_TAG)

    return {
      success: true,
      message: "결제 모듈은 이후 연결됩니다.",
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : "결제 준비에 실패했습니다."
    return { success: false, message }
  }
}
