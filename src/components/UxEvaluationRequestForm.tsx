"use client"

import { useState, useMemo, useLayoutEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  UxEvaluationRequestSchema,
  isWebsiteUrl,
  type UxEvaluationRequestFormData,
} from "@/lib/ux-evaluation-request-schema"
import { createUxEvaluationRequestAction } from "@/app/actions/ux-evaluation-request-actions"
import { handlePhoneNumberInput, isValidPhoneNumber } from "@/lib/phone-format"
import { toast } from "sonner"
import { Eye, EyeOff, Globe, Link2, Lock, Mail, Phone, FileText, User } from "lucide-react"

interface UxEvaluationRequestFormProps {
  userEmail: string
}

export default function UxEvaluationRequestForm({
  userEmail,
}: UxEvaluationRequestFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isPasswordVisible, setIsPasswordVisible] = useState(false)

  useLayoutEffect(() => {
    let cancelled = false
    let userInteracted = false

    const markUserInteracted = (): void => {
      userInteracted = true
    }

    const keepTopIfIdle = (): void => {
      if (cancelled || userInteracted) {
        return
      }
      window.scrollTo(0, 0)
      if (
        document.activeElement instanceof HTMLElement &&
        document.activeElement !== document.body
      ) {
        document.activeElement.blur()
      }
    }

    keepTopIfIdle()

    window.addEventListener("wheel", markUserInteracted, { passive: true })
    window.addEventListener("touchmove", markUserInteracted, { passive: true })
    window.addEventListener("keydown", markUserInteracted)

    const frameId = window.requestAnimationFrame(keepTopIfIdle)
    const timeoutIds = [
      window.setTimeout(keepTopIfIdle, 50),
      window.setTimeout(keepTopIfIdle, 150),
      window.setTimeout(keepTopIfIdle, 300),
      window.setTimeout(keepTopIfIdle, 600),
      window.setTimeout(keepTopIfIdle, 1000),
    ]

    return () => {
      cancelled = true
      window.cancelAnimationFrame(frameId)
      for (const timeoutId of timeoutIds) {
        window.clearTimeout(timeoutId)
      }
      window.removeEventListener("wheel", markUserInteracted)
      window.removeEventListener("touchmove", markUserInteracted)
      window.removeEventListener("keydown", markUserInteracted)
    }
  }, [])

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
    trigger,
  } = useForm<UxEvaluationRequestFormData>({
    resolver: zodResolver(UxEvaluationRequestSchema),
    defaultValues: {
      requesterName: "",
      requesterPhone: "",
      requesterEmail: userEmail,
      siteUrl: "",
      signupUrl: "",
      loginId: "",
      loginPassword: "",
      requestNotes: "",
    },
  })

  const siteUrlRegister = register("siteUrl")
  const signupUrlRegister = register("signupUrl")
  const watchedValues = watch()

  const requiredFieldsInfo = useMemo(() => {
    const requiredFields = [
      "requesterName",
      "requesterPhone",
      "requesterEmail",
      "siteUrl",
      "signupUrl",
      "loginId",
      "loginPassword",
    ] as const

    const filledFields = requiredFields.filter((field) => {
      const value = field === "requesterEmail" ? userEmail : watchedValues[field]
      return value && value.toString().trim().length > 0
    })

    const hasValidPhoneNumber = isValidPhoneNumber(watchedValues.requesterPhone ?? "")
    const hasValidWebsiteUrls =
      isWebsiteUrl(watchedValues.siteUrl ?? "") &&
      isWebsiteUrl(watchedValues.signupUrl ?? "")

    const isFormValid =
      filledFields.length === requiredFields.length &&
      hasValidPhoneNumber &&
      hasValidWebsiteUrls

    return {
      isFormValid,
      totalRequired: requiredFields.length,
      filledCount: filledFields.length,
      missingCount: requiredFields.length - filledFields.length,
      hasValidPhoneNumber,
      hasValidWebsiteUrls,
    }
  }, [watchedValues, userEmail])

  const isFormValid = requiredFieldsInfo.isFormValid

  const onSubmit = async (data: UxEvaluationRequestFormData) => {
    setIsSubmitting(true)

    try {
      await createUxEvaluationRequestAction({
        ...data,
        requesterEmail: userEmail,
      })
    } catch (error) {
      console.error("폼 제출 오류:", error)

      if (
        error instanceof Error &&
        "digest" in error &&
        typeof error.digest === "string" &&
        error.digest.includes("NEXT_REDIRECT")
      ) {
        return
      }

      setTimeout(() => {
        toast.error(error instanceof Error ? error.message : "오류가 발생했습니다.")
      }, 100)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0b0d] via-[#141618] to-[#1a1c1e] py-8 px-6">
      <div className="max-w-4xl mx-auto">
        <Card className="bg-gray-900/50 border-gray-700/50 backdrop-blur-sm">
          <CardHeader className="text-center">
            <CardTitle className="text-3xl font-bold text-white mb-2">
              UX 평가 요청
            </CardTitle>
            <p className="text-gray-400">
              사이트 UX 수준이 7 Class 중에서 어느 단계에 해당하는지 평가해 보세요.
            </p>
          </CardHeader>
          <CardContent className="space-y-8">
            <form
              onSubmit={handleSubmit(onSubmit)}
              className="space-y-8"
              autoComplete="off"
            >
              <div className="space-y-6">
                <div className="flex items-center space-x-2 mb-4">
                  <Phone className="w-5 h-5 text-blue-400" />
                  <h3 className="text-xl font-semibold text-white">요청자 정보</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="requesterName" className="text-gray-300">
                      요청자 이름 <span className="text-red-400">*</span>
                    </Label>
                    <Input
                      id="requesterName"
                      {...register("requesterName")}
                      className="bg-gray-800/50 border-gray-600 text-white placeholder-gray-400 h-12 text-base"
                      placeholder="이름을 입력해주세요"
                      maxLength={50}
                    />
                    {errors.requesterName && (
                      <p className="text-red-400 text-sm">{errors.requesterName.message}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="requesterPhone" className="text-gray-300">
                      핸드폰 번호 <span className="text-red-400">*</span>
                    </Label>
                    <Input
                      id="requesterPhone"
                      {...register("requesterPhone")}
                      className="bg-gray-800/50 border-gray-600 text-white placeholder-gray-400 h-12 text-base"
                      placeholder="010-0000-0000"
                      onChange={(e) => {
                        handlePhoneNumberInput(e.target.value, (formatted) => {
                          setValue("requesterPhone", formatted, { shouldValidate: true })
                        })
                      }}
                      maxLength={13}
                    />
                    {errors.requesterPhone && (
                      <p className="text-red-400 text-sm">{errors.requesterPhone.message}</p>
                    )}
                  </div>

                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="requesterEmail" className="text-gray-300 flex items-center space-x-1">
                      <Mail className="w-4 h-4" />
                      <span>
                        이메일 주소 <span className="text-red-400">*</span>
                      </span>
                    </Label>
                    <Input
                      id="requesterEmail"
                      type="email"
                      {...register("requesterEmail")}
                      className="bg-gray-800/50 border-gray-600 text-white placeholder-gray-400 h-12 text-base"
                      placeholder={userEmail}
                      disabled
                      maxLength={100}
                      value={userEmail}
                      autoComplete="off"
                    />
                    {errors.requesterEmail && (
                      <p className="text-red-400 text-sm">{errors.requesterEmail.message}</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <div className="flex items-center space-x-2 mb-4">
                  <Globe className="w-5 h-5 text-green-400" />
                  <h3 className="text-xl font-semibold text-white">사이트 정보</h3>
                </div>

                <div className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="siteUrl" className="text-gray-300 flex items-center space-x-1">
                      <Globe className="w-4 h-4" />
                      <span>
                        사이트 주소 <span className="text-red-400">*</span>
                      </span>
                    </Label>
                    <Input
                      id="siteUrl"
                      type="url"
                      {...siteUrlRegister}
                      className="bg-gray-800/50 border-gray-600 text-white placeholder-gray-400 h-12 text-base"
                      placeholder="https://example.com"
                      maxLength={500}
                      autoComplete="off"
                      onBlur={(event) => {
                        void siteUrlRegister.onBlur(event)
                        void trigger("siteUrl")
                      }}
                    />
                    <div className="text-right text-xs text-gray-500">
                      {watchedValues.siteUrl?.length || 0}/500자
                    </div>
                    {errors.siteUrl && (
                      <p className="text-red-400 text-sm">{errors.siteUrl.message}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="signupUrl" className="text-gray-300 flex items-center space-x-1">
                      <Link2 className="w-4 h-4" />
                      <span>
                        회원가입 페이지 링크 <span className="text-red-400">*</span>
                      </span>
                    </Label>
                    <Input
                      id="signupUrl"
                      type="url"
                      {...signupUrlRegister}
                      className="bg-gray-800/50 border-gray-600 text-white placeholder-gray-400 h-12 text-base"
                      placeholder="https://example.com/signup"
                      maxLength={500}
                      autoComplete="off"
                      onBlur={(event) => {
                        void signupUrlRegister.onBlur(event)
                        void trigger("signupUrl")
                      }}
                    />
                    <p className="text-xs text-gray-500">
                      SSO(구글, 카카오 등)를 제외한 일반 회원가입 페이지 링크를 입력해주세요.
                    </p>
                    <div className="text-right text-xs text-gray-500">
                      {watchedValues.signupUrl?.length || 0}/500자
                    </div>
                    {errors.signupUrl && (
                      <p className="text-red-400 text-sm">{errors.signupUrl.message}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="loginId" className="text-gray-300 flex items-center space-x-1">
                        <User className="w-4 h-4" />
                        <span>
                          로그인 ID <span className="text-red-400">*</span>
                        </span>
                      </Label>
                      <Input
                        id="loginId"
                        {...register("loginId")}
                        className="bg-gray-800/50 border-gray-600 text-white placeholder-gray-400 h-12 text-base"
                        placeholder="로그인 ID를 입력해주세요"
                        maxLength={255}
                        autoComplete="off"
                        autoCorrect="off"
                        autoCapitalize="none"
                        spellCheck={false}
                        readOnly
                        onFocus={(event) => {
                          event.currentTarget.readOnly = false
                        }}
                        data-lpignore="true"
                        data-1p-ignore="true"
                        data-form-type="other"
                      />
                      {errors.loginId && (
                        <p className="text-red-400 text-sm">{errors.loginId.message}</p>
                      )}
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="loginPassword" className="text-gray-300 flex items-center space-x-1">
                        <Lock className="w-4 h-4" />
                        <span>
                          로그인 비번 <span className="text-red-400">*</span>
                        </span>
                      </Label>
                      <div className="relative">
                        <Input
                          id="loginPassword"
                          type={isPasswordVisible ? "text" : "password"}
                          {...register("loginPassword")}
                          className="bg-gray-800/50 border-gray-600 text-white placeholder-gray-400 h-12 text-base pr-12"
                          placeholder="로그인 비밀번호를 입력해주세요"
                          maxLength={255}
                          autoComplete="new-password"
                          readOnly
                          onFocus={(event) => {
                            event.currentTarget.readOnly = false
                          }}
                          data-lpignore="true"
                          data-1p-ignore="true"
                          data-form-type="other"
                        />
                        <button
                          type="button"
                          onClick={() => setIsPasswordVisible((visible) => !visible)}
                          className="absolute inset-y-0 right-0 flex items-center px-3 text-gray-400 hover:text-white"
                          aria-label={isPasswordVisible ? "로그인 비밀번호 숨기기" : "로그인 비밀번호 보기"}
                          aria-pressed={isPasswordVisible}
                        >
                          {isPasswordVisible ? (
                            <EyeOff className="w-5 h-5" />
                          ) : (
                            <Eye className="w-5 h-5" />
                          )}
                        </button>
                      </div>
                      {errors.loginPassword && (
                        <p className="text-red-400 text-sm">{errors.loginPassword.message}</p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="requestNotes" className="text-gray-300 flex items-center space-x-1">
                      <FileText className="w-4 h-4" />
                      <span>요청 사항</span>
                    </Label>
                    <Textarea
                      id="requestNotes"
                      {...register("requestNotes")}
                      className="bg-gray-800/50 border-gray-600 text-white placeholder-gray-400 min-h-[140px] md:min-h-[160px] resize-y"
                      placeholder="특별한 요청사항이 있다면 기입해주세요. (선택사항)"
                      maxLength={5000}
                      rows={6}
                    />
                    <div className="text-right text-xs text-gray-500">
                      {watchedValues.requestNotes?.length || 0}/5000자
                    </div>
                    {errors.requestNotes && (
                      <p className="text-red-400 text-sm">{errors.requestNotes.message}</p>
                    )}

                    {!isFormValid && (
                      <div className="mt-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg">
                        <p className="text-red-400 text-sm flex items-center space-x-2">
                          <span className="text-red-500">⚠️</span>
                          <span>
                            {requiredFieldsInfo.missingCount > 0
                              ? `필수 항목 ${requiredFieldsInfo.totalRequired}개 중에서 ${requiredFieldsInfo.missingCount}개가 미입력 상태입니다.`
                              : !requiredFieldsInfo.hasValidPhoneNumber
                                ? "핸드폰 번호를 올바른 형식으로 입력해주세요. (예: 010-0000-0000)"
                                : "사이트 주소와 회원가입 페이지 링크를 올바른 웹 사이트 주소 형식으로 입력해주세요."}
                          </span>
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 justify-end pt-6 border-t border-gray-700">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => window.history.back()}
                  className="sm:w-auto border-gray-600 text-gray-300 hover:bg-gray-800"
                >
                  취소
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting || !isFormValid}
                  className="sm:w-auto bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  title={!isFormValid ? "필수 항목을 모두 입력해주세요" : ""}
                >
                  {isSubmitting ? "처리 중..." : "결제 후 요청"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
