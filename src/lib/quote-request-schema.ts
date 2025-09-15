import { z } from 'zod'

// 핸드폰 번호 유효성 검사를 위한 커스텀 함수
const validatePhoneNumber = (value: string) => {
  // 숫자만 추출
  const numbers = value.replace(/[^\d]/g, '')
  
  // 11자리 숫자인지 확인 (010으로 시작)
  if (numbers.length !== 11) {
    return false
  }
  
  // 010으로 시작하는지 확인
  if (!numbers.startsWith('010')) {
    return false
  }
  
  return true
}

export const QuoteRequestSchema = z.object({
  requesterName: z.string().min(1, '요청자 이름은 필수입니다'),
  requesterPhone: z.string()
    .min(1, '핸드폰 번호는 필수입니다')
    .refine(validatePhoneNumber, {
      message: '올바른 핸드폰 번호를 입력해주세요 (010으로 시작하는 11자리 숫자)'
    }),
  requesterEmail: z.string()
    .min(1, '이메일 주소는 필수입니다')
    .email('올바른 이메일 형식이 아닙니다'),
  projectName: z.string()
    .min(1, '공사명은 필수입니다')
    .max(100, '공사명은 최대 100자까지 입력 가능합니다'),
  siteLocation: z.string()
    .min(1, '현장 위치는 필수입니다')
    .max(100, '현장 위치는 최대 100자까지 입력 가능합니다'),
  constructionPeriod: z.string()
    .min(1, '공사 기간은 필수입니다')
    .max(100, '공사 기간은 최대 100자까지 입력 가능합니다'),
  constructionScope: z.string()
    .min(1, '시공 범위는 필수입니다')
    .max(500, '시공 범위는 최대 500자까지 입력 가능합니다'),
  constructionVolume: z.string()
    .min(1, '공사 물량은 필수입니다')
    .max(500, '공사 물량은 최대 500자까지 입력 가능합니다'),
  insulationMaterial: z.string()
    .max(500, '시공 단열재는 최대 500자까지 입력 가능합니다')
    .optional(),
  specialRequirements: z.string()
    .max(500, '시공 요청사항은 최대 500자까지 입력 가능합니다')
    .optional(),
})

export type QuoteRequestFormData = z.infer<typeof QuoteRequestSchema>
