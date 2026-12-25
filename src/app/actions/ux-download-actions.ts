"use server"

import { z } from "zod"
import { revalidatePath, revalidateTag } from "next/cache"
import { HOMEPAGE_PUBLIC_CACHE_TAG } from "@/lib/homepage-cache"
import { auth } from "@clerk/nextjs/server"
import {
  getUxCompanyById,
  incrementUxCompanyDownloadCount,
} from "@/db/queries/ux-companies"
import { recordUniqueMemberReportDownload } from "@/db/queries/ux-member-report-downloads"
import {
  createUxPayment,
  getPaidPaymentByUserAndCompany,
  getPaidPaymentByUserCompanyAndReportType,
} from "@/db/queries/ux-payments"
import {
  getUxCompanyDetailReportByIdAndCompanyId,
  getUxCompanyDetailReportsByCompanyId,
} from "@/db/queries/ux-company-detail-reports"

const CompanyIdSchema = z.object({
  companyId: z.coerce.number().int().positive(),
})

const DetailDownloadSchema = z.object({
  companyId: z.coerce.number().int().positive(),
  reportId: z.coerce.number().int().positive().optional(),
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

async function ensurePaidOrZeroPriceAccess(params: {
  userId: string
  companyId: number
  price: number
  reportType: "detail" | "improvement"
}): Promise<{ allowed: boolean; message?: string }> {
  const paid = await getPaidPaymentByUserCompanyAndReportType(
    params.userId,
    params.companyId,
    params.reportType
  )
  if (paid) {
    return { allowed: true }
  }

  if (params.price === 0) {
    await createUxPayment({
      clerkUserId: params.userId,
      companyId: params.companyId,
      amount: 0,
      status: "paid",
      reportType: params.reportType,
    })
    return { allowed: true }
  }

  return { allowed: false, message: "결제 후 보고서를 다운로드할 수 있습니다." }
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

    if (userId) {
      const isFirstDownload = await recordUniqueMemberReportDownload({
        clerkUserId: userId,
        companyId: company.id,
        reportType: "summary",
      })
      if (isFirstDownload) {
        await incrementUxCompanyDownloadCount(company.id, "summary")
        revalidatePath("/")
        revalidatePath("/dashboard")
        revalidateTag(HOMEPAGE_PUBLIC_CACHE_TAG)
      }
    }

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

    const access = await ensurePaidOrZeroPriceAccess({
      userId,
      companyId: company.id,
      price: company.improvementDownloadPrice,
      reportType: "improvement",
    })
    if (!access.allowed) {
      return {
        success: false,
        message: access.message ?? "결제 후 개선 제안 보고서를 다운로드할 수 있습니다.",
      }
    }

    const isFirstDownload = await recordUniqueMemberReportDownload({
      clerkUserId: userId,
      companyId: company.id,
      reportType: "improvement",
    })
    if (isFirstDownload) {
      await incrementUxCompanyDownloadCount(company.id, "improvement")
      revalidatePath("/")
      revalidatePath("/dashboard")
      revalidateTag(HOMEPAGE_PUBLIC_CACHE_TAG)
      revalidatePath(`/ux-report/${company.id}`)
    }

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
  companyId: number,
  reportId?: number
): Promise<DownloadActionResult> {
  try {
    const input = DetailDownloadSchema.parse({ companyId, reportId })
    const { userId } = await auth()
    if (!userId) {
      return { success: false, message: "유료 보고서를 다운로드하려면 로그인이 필요합니다." }
    }

    const company = await getUxCompanyById(input.companyId)
    if (!company) {
      return { success: false, message: "UX 평가 상세 보고서를 찾을 수 없습니다." }
    }

    let fileUrl = company.uxDetailFileUrl
    let fileName = company.uxDetailFileName ?? "ux-detail-report"
    let detailReportId = 0

    if (input.reportId) {
      const detailReport = await getUxCompanyDetailReportByIdAndCompanyId(
        input.reportId,
        company.id
      )
      if (!detailReport) {
        return { success: false, message: "UX 평가 상세 보고서를 찾을 수 없습니다." }
      }
      fileUrl = detailReport.fileUrl
      fileName = detailReport.fileName ?? detailReport.reportName
      detailReportId = detailReport.id
    } else {
      const detailReports = await getUxCompanyDetailReportsByCompanyId(company.id)
      const firstReport = detailReports[0]
      if (firstReport) {
        fileUrl = firstReport.fileUrl
        fileName = firstReport.fileName ?? firstReport.reportName
        detailReportId = firstReport.id
      }
    }

    if (!fileUrl) {
      return { success: false, message: "UX 평가 상세 보고서를 찾을 수 없습니다." }
    }

    const access = await ensurePaidOrZeroPriceAccess({
      userId,
      companyId: company.id,
      price: company.downloadPrice,
      reportType: "detail",
    })
    if (!access.allowed) {
      return {
        success: false,
        message: access.message ?? "결제 후 상세 보고서를 다운로드할 수 있습니다.",
      }
    }

    const isFirstDownload = await recordUniqueMemberReportDownload({
      clerkUserId: userId,
      companyId: company.id,
      reportType: "detail",
      detailReportId,
    })
    if (isFirstDownload) {
      await incrementUxCompanyDownloadCount(company.id, "detail")
      revalidatePath("/")
      revalidatePath("/dashboard")
      revalidateTag(HOMEPAGE_PUBLIC_CACHE_TAG)
      revalidatePath(`/ux-report/${company.id}`)
    }

    return {
      success: true,
      message: "다운로드를 시작합니다.",
      url: fileUrl,
      fileName,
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
    const { userId } = await auth()
    if (!userId) {
      return { success: false, message: "유료 보고서를 다운로드하려면 로그인이 필요합니다." }
    }

    const company = await getUxCompanyById(input.companyId)
    if (!company || !isHomepageCompany(company)) {
      return { success: false, message: "결제할 수 없는 보고서입니다." }
    }

    return {
      success: true,
      message: "결제 정보를 확인했습니다.",
    }
  } catch (error) {
    const message = error instanceof Error ? error.message : "결제 준비에 실패했습니다."
    return { success: false, message }
  }
}
