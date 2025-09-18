'use client'

import { useState, useMemo } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { QuoteRequestSchema, type QuoteRequestFormData } from '@/lib/quote-request-schema'
import { createQuoteRequestAction, updateQuoteRequestAction } from '@/app/actions/quote-request-actions'
import { formatPhoneNumber, handlePhoneNumberInput } from '@/lib/phone-format'
import { toast } from 'sonner'
import { Building, Phone, Mail, MapPin, Calendar, Wrench, Package, Shield, FileText } from 'lucide-react'

interface QuoteRequestFormProps {
  mode?: 'create' | 'edit'
  initialData?: QuoteRequestFormData
  requestId?: string
  userEmail?: string
}

export default function QuoteRequestForm({ 
  mode = 'create', 
  initialData, 
  requestId,
  userEmail 
}: QuoteRequestFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
  } = useForm<QuoteRequestFormData>({
    resolver: zodResolver(QuoteRequestSchema),
    defaultValues: {
      requesterEmail: userEmail || initialData?.requesterEmail || '',
      ...initialData,
      // 초기값도 포맷팅 적용
      requesterPhone: initialData?.requesterPhone ? formatPhoneNumber(initialData.requesterPhone) : '',
    },
  })

  const watchedValues = watch()

  // 필수 항목이 모두 입력되었는지 확인하는 로직
  const requiredFieldsInfo = useMemo(() => {
    const requiredFields = [
      'requesterName',
      'requesterPhone', 
      'requesterEmail',
      'projectName',
      'siteLocation',
      'constructionPeriod',
      'constructionScope',
      'constructionVolume'
    ] as const

    const filledFields = requiredFields.filter(field => {
      const value = watchedValues[field]
      return value && value.toString().trim().length > 0
    })

    const isFormValid = filledFields.length === requiredFields.length

    return {
      isFormValid,
      totalRequired: requiredFields.length,
      filledCount: filledFields.length,
      missingCount: requiredFields.length - filledFields.length
    }
  }, [watchedValues])

  const isFormValid = requiredFieldsInfo.isFormValid

  const onSubmit = async (data: QuoteRequestFormData) => {
    setIsSubmitting(true)
    
    try {
      if (mode === 'edit' && requestId) {
        await updateQuoteRequestAction(requestId, data)
        // 성공 시 리다이렉트되므로 토스트는 표시되지 않음
      } else {
        await createQuoteRequestAction(data)
        // 성공 시 리다이렉트되므로 토스트는 표시되지 않음
      }
    } catch (error) {
      console.error('폼 제출 오류:', error)
      
      // NEXT_REDIRECT 오류는 정상적인 리다이렉트이므로 무시
      if (error instanceof Error && 'digest' in error && typeof error.digest === 'string' && error.digest.includes('NEXT_REDIRECT')) {
        return // 정상적인 리다이렉트
      }
      
      // 실제 오류만 처리
      setTimeout(() => {
        toast.error(error instanceof Error ? error.message : '오류가 발생했습니다.')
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
              {mode === 'edit' ? '견적 요청 수정' : '무료 견적 요청'}
            </CardTitle>
            <p className="text-gray-400">
              {mode === 'edit' 
                ? '견적 요청 내용을 수정해주세요' 
                : '단열 시공에 대한 전문적인 견적을 받아보세요'
              }
            </p>
          </CardHeader>
          <CardContent className="space-y-8">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
              {/* 요청자 정보 섹션 */}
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
                      {...register('requesterName')}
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
                      {...register('requesterPhone')}
                      className="bg-gray-800/50 border-gray-600 text-white placeholder-gray-400 h-12 text-base"
                      placeholder="010-0000-0000"
                      onChange={(e) => {
                        handlePhoneNumberInput(e.target.value, (formatted) => {
                          setValue('requesterPhone', formatted, { shouldValidate: true })
                        })
                      }}
                      maxLength={13} // 010-0000-0000 형식의 최대 길이
                    />
                    {errors.requesterPhone && (
                      <p className="text-red-400 text-sm">{errors.requesterPhone.message}</p>
                    )}
                  </div>

                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="requesterEmail" className="text-gray-300 flex items-center space-x-1">
                      <Mail className="w-4 h-4" />
                      <span>이메일 주소 <span className="text-red-400">*</span></span>
                    </Label>
                    <Input
                      id="requesterEmail"
                      type="email"
                      {...register('requesterEmail')}
                      className="bg-gray-800/50 border-gray-600 text-white placeholder-gray-400 h-12 text-base"
                      placeholder={userEmail ? userEmail : "example@email.com"}
                      disabled={!!userEmail}
                      maxLength={100}
                      value={userEmail || watchedValues.requesterEmail || ''}
                      onChange={(e) => {
                        if (!userEmail) {
                          setValue('requesterEmail', e.target.value, { shouldValidate: true })
                        }
                      }}
                    />
                    {errors.requesterEmail && (
                      <p className="text-red-400 text-sm">{errors.requesterEmail.message}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* 공사 정보 섹션 */}
              <div className="space-y-6">
                <div className="flex items-center space-x-2 mb-4">
                  <Building className="w-5 h-5 text-green-400" />
                  <h3 className="text-xl font-semibold text-white">공사 정보</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="projectName" className="text-gray-300">
                      공사명 <span className="text-red-400">*</span>
                    </Label>
                    <Input
                      id="projectName"
                      {...register('projectName')}
                      className="bg-gray-800/50 border-gray-600 text-white placeholder-gray-400 h-12 text-base"
                      placeholder="예: 단독주택 외벽 단열공사"
                      maxLength={100}
                    />
                    <div className="text-right text-xs text-gray-500">
                      {(watchedValues.projectName?.length || 0)}/100자
                    </div>
                    {errors.projectName && (
                      <p className="text-red-400 text-sm">{errors.projectName.message}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="siteLocation" className="text-gray-300 flex items-center space-x-1">
                      <MapPin className="w-4 h-4" />
                      <span>현장 위치 <span className="text-red-400">*</span></span>
                    </Label>
                    <Input
                      id="siteLocation"
                      {...register('siteLocation')}
                      className="bg-gray-800/50 border-gray-600 text-white placeholder-gray-400 h-12 text-base"
                      placeholder="예: 서울시 강남구 역삼동"
                      maxLength={100}
                    />
                    <div className="text-right text-xs text-gray-500">
                      {(watchedValues.siteLocation?.length || 0)}/100자
                    </div>
                    {errors.siteLocation && (
                      <p className="text-red-400 text-sm">{errors.siteLocation.message}</p>
                    )}
                  </div>

                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="constructionPeriod" className="text-gray-300 flex items-center space-x-1">
                      <Calendar className="w-4 h-4" />
                      <span>공사 기간 <span className="text-red-400">*</span></span>
                    </Label>
                    <Input
                      id="constructionPeriod"
                      {...register('constructionPeriod')}
                      className="bg-gray-800/50 border-gray-600 text-white placeholder-gray-400 h-12 text-base"
                      placeholder="예: 2024년 3월 1일 ~ 3월 15일 (2주간)"
                      maxLength={100}
                    />
                    <div className="text-right text-xs text-gray-500">
                      {(watchedValues.constructionPeriod?.length || 0)}/100자
                    </div>
                    {errors.constructionPeriod && (
                      <p className="text-red-400 text-sm">{errors.constructionPeriod.message}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* 시공 상세 정보 섹션 */}
              <div className="space-y-6">
                <div className="flex items-center space-x-2 mb-4">
                  <Wrench className="w-5 h-5 text-orange-400" />
                  <h3 className="text-xl font-semibold text-white">시공 상세 정보</h3>
                </div>

                <div className="space-y-6">
                  <div className="space-y-2">
                    <Label htmlFor="constructionScope" className="text-gray-300">
                      시공 범위 <span className="text-red-400">*</span>
                    </Label>
                    <Textarea
                      id="constructionScope"
                      {...register('constructionScope')}
                      className="bg-gray-800/50 border-gray-600 text-white placeholder-gray-400 min-h-[140px] md:min-h-[160px] resize-y"
                      placeholder="시공할 범위를 상세히 기입해주세요. (예: 외벽 전체, 지하실 벽면, 옥상 등)"
                      maxLength={500}
                      rows={6}
                    />
                    <div className="text-right text-xs text-gray-500">
                      {(watchedValues.constructionScope?.length || 0)}/500자
                    </div>
                    {errors.constructionScope && (
                      <p className="text-red-400 text-sm">{errors.constructionScope.message}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="constructionVolume" className="text-gray-300 flex items-center space-x-1">
                      <Package className="w-4 h-4" />
                      <span>공사 물량 <span className="text-red-400">*</span></span>
                    </Label>
                    <Textarea
                      id="constructionVolume"
                      {...register('constructionVolume')}
                      className="bg-gray-800/50 border-gray-600 text-white placeholder-gray-400 min-h-[140px] md:min-h-[160px] resize-y"
                      placeholder="공사 물량을 상세히 기입해주세요. (예: 면적 200㎡, 높이 3m, 벽체 두께 등)"
                      maxLength={500}
                      rows={6}
                    />
                    <div className="text-right text-xs text-gray-500">
                      {(watchedValues.constructionVolume?.length || 0)}/500자
                    </div>
                    {errors.constructionVolume && (
                      <p className="text-red-400 text-sm">{errors.constructionVolume.message}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="insulationMaterial" className="text-gray-300 flex items-center space-x-1">
                      <Shield className="w-4 h-4" />
                      <span>시공 단열재</span>
                    </Label>
                    <Textarea
                      id="insulationMaterial"
                      {...register('insulationMaterial')}
                      className="bg-gray-800/50 border-gray-600 text-white placeholder-gray-400 min-h-[120px] md:min-h-[140px] resize-y"
                      placeholder="원하는 단열재가 있다면 기입해주세요. (예: 폴리우레탄폼, 압출법보온판 등, 선택사항)"
                      maxLength={500}
                      rows={5}
                    />
                    <div className="text-right text-xs text-gray-500">
                      {(watchedValues.insulationMaterial?.length || 0)}/500자
                    </div>
                    {errors.insulationMaterial && (
                      <p className="text-red-400 text-sm">{errors.insulationMaterial.message}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="specialRequirements" className="text-gray-300 flex items-center space-x-1">
                      <FileText className="w-4 h-4" />
                      <span>시공 요청사항</span>
                    </Label>
                    <Textarea
                      id="specialRequirements"
                      {...register('specialRequirements')}
                      className="bg-gray-800/50 border-gray-600 text-white placeholder-gray-400 min-h-[120px] md:min-h-[140px] resize-y"
                      placeholder="특별한 요청사항이나 주의사항이 있다면 기입해주세요. (선택사항)"
                      maxLength={500}
                      rows={5}
                    />
                    <div className="text-right text-xs text-gray-500">
                      {(watchedValues.specialRequirements?.length || 0)}/500자
                    </div>
                    {errors.specialRequirements && (
                      <p className="text-red-400 text-sm">{errors.specialRequirements.message}</p>
                    )}
                    
                    {/* 필수 항목 미입력 알림 메시지 */}
                    {!isFormValid && (
                      <div className="mt-4 p-3 bg-red-500/10 border border-red-500/30 rounded-lg">
                        <p className="text-red-400 text-sm flex items-center space-x-2">
                          <span className="text-red-500">⚠️</span>
                          <span>
                            필수 항목 {requiredFieldsInfo.totalRequired}개 중에서 {requiredFieldsInfo.missingCount}개가 미입력 상태입니다.
                          </span>
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* 제출 버튼 */}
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
                  title={!isFormValid ? '필수 항목을 모두 입력해주세요' : ''}
                >
                  {isSubmitting ? '처리 중...' : mode === 'edit' ? '완료' : '견적 요청'}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
