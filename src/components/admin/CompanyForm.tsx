"use client"

import React, { useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Checkbox } from "@/components/ui/checkbox"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type {
  ClientCompanyDetailReportManagementData,
  ClientCompanyManagementData,
} from "@/lib/admin-dto-mappers"
import { UX_CLASS_NONE_VALUE, UX_CLASS_OPTIONS } from "@/lib/ux-class-defaults"
import { formatFileSize } from "@/lib/format-file-size"
import {
  createCompanyAction,
  deleteCompanyReportFileAction,
  deleteUnsavedReportFileAction,
  updateCompanyAction,
  uploadAdminReportFileAction,
} from "@/app/actions/admin-actions"

interface CompanyFormProps {
  groupId: number
  company?: ClientCompanyManagementData
  detailReports?: ClientCompanyDetailReportManagementData[]
  websiteTerminology?: boolean
}

interface DraftDetailReport {
  key: string
  persistedId: number | null
  reportName: string
  fileUrl: string | null
  fileName: string | null
  fileSize: number | null
  isUploading: boolean
}

function createDraftKey(): string {
  return `detail-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

function confirmDeleteToast(onConfirm: () => Promise<void>): void {
  toast("이 보고서를 삭제할까요?", {
    description: "삭제하면 blob 스토리지에서도 파일이 제거됩니다.",
    duration: 10000,
    action: {
      label: "삭제",
      onClick: () => {
        void onConfirm()
      },
    },
    cancel: {
      label: "취소",
      onClick: () => undefined,
    },
  })
}

export default function CompanyForm({
  groupId,
  company,
  detailReports = [],
  websiteTerminology = false,
}: CompanyFormProps) {
  const router = useRouter()
  const entityLabel = websiteTerminology ? "웹사이트" : "회사"
  const [uxClass, setUxClass] = useState(
    company?.uxClass ? String(company.uxClass) : UX_CLASS_NONE_VALUE
  )
  const [isPublic, setIsPublic] = useState(company?.isPublic ?? false)
  const [showOnHomepage, setShowOnHomepage] = useState(company?.showOnHomepage ?? false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [draftReports, setDraftReports] = useState<DraftDetailReport[]>(() =>
    detailReports.map((report) => ({
      key: `saved-${report.id}`,
      persistedId: report.id,
      reportName: report.reportName,
      fileUrl: report.fileUrl,
      fileName: report.fileName,
      fileSize: report.fileSize,
      isUploading: false,
    }))
  )

  const uploadedDraftReports = useMemo(
    () => draftReports.filter((report) => Boolean(report.fileUrl)),
    [draftReports]
  )

  const handleAddDetailReport = (): void => {
    setDraftReports((current) => [
      ...current,
      {
        key: createDraftKey(),
        persistedId: null,
        reportName: "",
        fileUrl: null,
        fileName: null,
        fileSize: null,
        isUploading: false,
      },
    ])
  }

  const handleDetailReportNameChange = (key: string, reportName: string): void => {
    setDraftReports((current) =>
      current.map((report) => (report.key === key ? { ...report, reportName } : report))
    )
  }

  const handleDetailReportUpload = async (key: string, file: File | null): Promise<void> => {
    if (!file) {
      return
    }

    const target = draftReports.find((report) => report.key === key)
    if (!target) {
      return
    }
    if (!target.reportName.trim()) {
      toast.error("UX 평가 상세 보고서 이름을 먼저 입력해주세요.")
      return
    }

    setDraftReports((current) =>
      current.map((report) =>
        report.key === key ? { ...report, isUploading: true } : report
      )
    )

    const formData = new FormData()
    formData.set("file", file)
    const result = await uploadAdminReportFileAction(formData)

    if (!result.success || !result.url) {
      setDraftReports((current) =>
        current.map((report) =>
          report.key === key ? { ...report, isUploading: false } : report
        )
      )
      toast.error(result.message)
      return
    }

    setDraftReports((current) =>
      current.map((report) =>
        report.key === key
          ? {
              ...report,
              fileUrl: result.url ?? null,
              fileName: result.fileName ?? file.name,
              fileSize: result.fileSize ?? file.size,
              isUploading: false,
            }
          : report
      )
    )
  }

  const handleDeleteRegisteredReport = (
    reportType: "summary" | "detail" | "improvement",
    detailReportId?: number
  ): void => {
    if (!company) {
      return
    }

    confirmDeleteToast(async () => {
      const result = await deleteCompanyReportFileAction({
        companyId: company.id,
        groupId,
        reportType,
        detailReportId,
      })
      if (!result.success) {
        toast.error(result.message)
        return
      }
      toast.success("blob 스토리지에서 삭제되었습니다.")
      if (reportType === "detail" && detailReportId) {
        setDraftReports((current) =>
          current.filter((report) => report.persistedId !== detailReportId)
        )
      }
      router.refresh()
    })
  }

  const handleDeleteDraftReport = (report: DraftDetailReport): void => {
    if (!report.fileUrl && !report.persistedId) {
      setDraftReports((current) => current.filter((item) => item.key !== report.key))
      return
    }

    confirmDeleteToast(async () => {
      if (report.persistedId && company) {
        const result = await deleteCompanyReportFileAction({
          companyId: company.id,
          groupId,
          reportType: "detail",
          detailReportId: report.persistedId,
        })
        if (!result.success) {
          toast.error(result.message)
          return
        }
      } else if (report.fileUrl) {
        const result = await deleteUnsavedReportFileAction(report.fileUrl)
        if (!result.success) {
          toast.error(result.message)
          return
        }
      }

      setDraftReports((current) => current.filter((item) => item.key !== report.key))
      toast.success("blob 스토리지에서 삭제되었습니다.")
      if (report.persistedId) {
        router.refresh()
      }
    })
  }

  const handleSubmit = async (formData: FormData): Promise<void> => {
    formData.set("groupId", String(groupId))
    formData.set("uxClass", uxClass)
    formData.set("isPublic", isPublic ? "true" : "false")
    formData.set("showOnHomepage", showOnHomepage ? "true" : "false")
    formData.set("detailReportCount", String(uploadedDraftReports.length))
    uploadedDraftReports.forEach((report, index) => {
      formData.set(`detailReportName_${index}`, report.reportName.trim())
      formData.set(`detailReportUrl_${index}`, report.fileUrl ?? "")
      formData.set(`detailReportFileName_${index}`, report.fileName ?? "")
      formData.set(
        `detailReportFileSize_${index}`,
        report.fileSize === null ? "" : String(report.fileSize)
      )
    })

    if (uploadedDraftReports.some((report) => report.reportName.trim().length === 0)) {
      toast.error("UX 평가 상세 보고서 이름을 입력해주세요.")
      return
    }
    if (uploadedDraftReports.length === 0) {
      toast.error("UX 평가 상세 보고서 파일을 등록해주세요.")
      return
    }

    setIsSubmitting(true)
    const result = company
      ? await updateCompanyAction(company.id, formData)
      : await createCompanyAction(formData)
    setIsSubmitting(false)

    if (result && !result.success) {
      toast.error(result.message)
    }
  }

  return (
    <form action={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>UX Class</Label>
          <Select value={uxClass} onValueChange={setUxClass}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="UX Class 선택" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={UX_CLASS_NONE_VALUE}>선택 안함</SelectItem>
              {UX_CLASS_OPTIONS.map((value) => (
                <SelectItem key={value} value={String(value)}>
                  UX Class {value}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="name">{entityLabel} 이름</Label>
          <Input id="name" name="name" defaultValue={company?.name ?? ""} required />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="ecommerceHomeUrl">이커머스 홈 페이지 링크</Label>
        <Input
          id="ecommerceHomeUrl"
          name="ecommerceHomeUrl"
          type="url"
          defaultValue={company?.ecommerceHomeUrl ?? ""}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="signupUrl">회원가입 페이지 링크</Label>
        <Input
          id="signupUrl"
          name="signupUrl"
          type="url"
          defaultValue={company?.signupUrl ?? ""}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="loginId">로그인 ID</Label>
          <Input id="loginId" name="loginId" defaultValue={company?.loginId ?? ""} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="loginPassword">로그인 비번</Label>
          <Input
            id="loginPassword"
            name="loginPassword"
            type="text"
            defaultValue={company?.loginPassword ?? ""}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="uxSummaryFile">UX 평가 요약 등록</Label>
        <Input
          id="uxSummaryFile"
          name="uxSummaryFile"
          type="file"
          accept=".pdf,.html,.htm,application/pdf,text/html,image/jpeg,image/png,image/webp,.doc,.docx,.hwp"
        />
        <p className="text-sm text-muted-foreground">
          PDF, HTML, Word, 한글, 이미지 파일을 등록할 수 있습니다.
        </p>
        {company?.uxSummaryFileName && (
          <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            <p>
              현재 파일: {company.uxSummaryFileName}
              {company.uxSummaryFileSize !== null
                ? ` (${formatFileSize(company.uxSummaryFileSize)})`
                : ""}
            </p>
            <Button
              type="button"
              variant="destructive"
              size="sm"
              onClick={() => handleDeleteRegisteredReport("summary")}
            >
              삭제
            </Button>
          </div>
        )}
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <Label>UX 평가 상세 보고서 등록</Label>
          <Button type="button" variant="outline" size="sm" onClick={handleAddDetailReport}>
            추가
          </Button>
        </div>

        {draftReports.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            추가 버튼을 눌러 UX 평가 상세 보고서를 등록하세요.
          </p>
        ) : (
          draftReports.map((report, index) => (
            <div key={report.key} className="space-y-2 rounded-md border p-3">
              <Label htmlFor={`detail-report-name-${report.key}`}>
                UX 평가 상세 보고서 이름 {index + 1}
              </Label>
              <Input
                id={`detail-report-name-${report.key}`}
                value={report.reportName}
                onChange={(event) =>
                  handleDetailReportNameChange(report.key, event.target.value)
                }
                placeholder="보고서 이름을 입력하세요"
              />
              {!report.fileUrl ? (
                <div className="space-y-2">
                  <Label htmlFor={`detail-report-file-${report.key}`}>업로드</Label>
                  <Input
                    id={`detail-report-file-${report.key}`}
                    type="file"
                    disabled={report.isUploading}
                    onChange={(event) => {
                      const file = event.target.files?.[0] ?? null
                      void handleDetailReportUpload(report.key, file)
                    }}
                  />
                  {report.isUploading ? (
                    <p className="text-sm text-muted-foreground">업로드 중...</p>
                  ) : null}
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                  <p>
                    {report.fileName ?? "업로드된 파일"}
                    {report.fileSize !== null ? ` (${formatFileSize(report.fileSize)})` : ""}
                  </p>
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    onClick={() => handleDeleteDraftReport(report)}
                  >
                    삭제
                  </Button>
                </div>
              )}
            </div>
          ))
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="uxImprovementFile">UX 개선 제안 보고서 등록</Label>
        <Input id="uxImprovementFile" name="uxImprovementFile" type="file" />
        {company?.uxImprovementFileName && (
          <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            <p>
              현재 파일: {company.uxImprovementFileName}
              {company.uxImprovementFileSize !== null
                ? ` (${formatFileSize(company.uxImprovementFileSize)})`
                : ""}
            </p>
            <Button
              type="button"
              variant="destructive"
              size="sm"
              onClick={() => handleDeleteRegisteredReport("improvement")}
            >
              삭제
            </Button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="downloadPrice">UX 상세 보고서 다운로드 가격</Label>
          <Input
            id="downloadPrice"
            name="downloadPrice"
            type="number"
            min={0}
            defaultValue={company?.downloadPrice ?? 0}
            required
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="improvementDownloadPrice">UX 개선 제안 보고서 다운로드 가격</Label>
          <Input
            id="improvementDownloadPrice"
            name="improvementDownloadPrice"
            type="number"
            min={0}
            defaultValue={company?.improvementDownloadPrice ?? 0}
            required
          />
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <label className="flex items-center gap-2 text-sm">
          <Checkbox
            checked={isPublic}
            onCheckedChange={(checked) => setIsPublic(checked === true)}
          />
          공개
        </label>
        <label className="flex items-center gap-2 text-sm">
          <Checkbox
            checked={showOnHomepage}
            onCheckedChange={(checked) => setShowOnHomepage(checked === true)}
          />
          홈 페이지 노출
        </label>
      </div>

      <div className="flex justify-end">
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? "저장 중..." : company ? "수정 저장" : `${entityLabel} 등록`}
        </Button>
      </div>
    </form>
  )
}
