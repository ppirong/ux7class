"use client"

import { useState } from "react"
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
import type { ClientCompanyManagementData } from "@/lib/admin-dto-mappers"
import { UX_CLASS_OPTIONS } from "@/lib/ux-class-defaults"
import {
  createCompanyAction,
  updateCompanyAction,
} from "@/app/actions/admin-actions"

interface CompanyFormProps {
  groupId: number
  company?: ClientCompanyManagementData
}

export default function CompanyForm({ groupId, company }: CompanyFormProps) {
  const [uxClass, setUxClass] = useState(String(company?.uxClass ?? 1))
  const [isPublic, setIsPublic] = useState(company?.isPublic ?? false)
  const [showOnHomepage, setShowOnHomepage] = useState(company?.showOnHomepage ?? false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmit = async (formData: FormData): Promise<void> => {
    formData.set("groupId", String(groupId))
    formData.set("uxClass", uxClass)
    formData.set("isPublic", isPublic ? "true" : "false")
    formData.set("showOnHomepage", showOnHomepage ? "true" : "false")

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
              {UX_CLASS_OPTIONS.map((value) => (
                <SelectItem key={value} value={String(value)}>
                  UX Class {value}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="name">회사 이름</Label>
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
          required
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="signupUrl">회원가입 페이지 링크</Label>
        <Input
          id="signupUrl"
          name="signupUrl"
          type="url"
          defaultValue={company?.signupUrl ?? ""}
          required
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="loginId">로그인 ID</Label>
          <Input id="loginId" name="loginId" defaultValue={company?.loginId ?? ""} required />
        </div>
        <div className="space-y-2">
          <Label htmlFor="loginPassword">로그인 비번</Label>
          <Input
            id="loginPassword"
            name="loginPassword"
            type="text"
            defaultValue={company?.loginPassword ?? ""}
            required
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="uxSummaryFile">UX 평가 요약 등록</Label>
        <Input id="uxSummaryFile" name="uxSummaryFile" type="file" />
        {company?.uxSummaryFileName && (
          <p className="text-sm text-muted-foreground">현재 파일: {company.uxSummaryFileName}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="uxDetailFile">UX 평가 상세 보고서 등록</Label>
        <Input id="uxDetailFile" name="uxDetailFile" type="file" />
        {company?.uxDetailFileName && (
          <p className="text-sm text-muted-foreground">현재 파일: {company.uxDetailFileName}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="uxImprovementFile">UX 개선 제안 보고서 등록</Label>
        <Input id="uxImprovementFile" name="uxImprovementFile" type="file" />
        {company?.uxImprovementFileName && (
          <p className="text-sm text-muted-foreground">현재 파일: {company.uxImprovementFileName}</p>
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
          {isSubmitting ? "저장 중..." : company ? "수정 저장" : "회사 등록"}
        </Button>
      </div>
    </form>
  )
}
