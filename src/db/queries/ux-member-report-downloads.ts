import { db } from "@/db"
import { uxMemberReportDownloads } from "@/db/schema"

export type UxReportDownloadType = "summary" | "detail" | "improvement"

export interface RecordUniqueReportDownloadInput {
  clerkUserId: string
  companyId: number
  reportType: UxReportDownloadType
  detailReportId?: number
}

export async function recordUniqueMemberReportDownload(
  input: RecordUniqueReportDownloadInput
): Promise<boolean> {
  const inserted = await db
    .insert(uxMemberReportDownloads)
    .values({
      clerkUserId: input.clerkUserId,
      companyId: input.companyId,
      reportType: input.reportType,
      detailReportId: input.detailReportId ?? 0,
    })
    .onConflictDoNothing({
      target: [
        uxMemberReportDownloads.clerkUserId,
        uxMemberReportDownloads.companyId,
        uxMemberReportDownloads.reportType,
        uxMemberReportDownloads.detailReportId,
      ],
    })
    .returning({ id: uxMemberReportDownloads.id })

  return inserted.length > 0
}
