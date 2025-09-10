import { Resend } from 'resend'

interface QuoteRequestEmailData {
  requesterName: string
  requesterPhone: string
  requesterEmail?: string
  projectName: string
  siteLocation: string
  constructionPeriod: string
  constructionScope: string
  constructionVolume: string
  insulationMaterial?: string
  specialRequirements?: string
  requestDate: string
}

// Resend 클라이언트 초기화
const resend = new Resend(process.env.RESEND_API_KEY)

export async function sendQuoteRequestEmail(data: QuoteRequestEmailData) {
  console.log('🚀 이메일 발송 시작:', { 
    requesterName: data.requesterName, 
    projectName: data.projectName 
  })
  
  try {
    // 환경 변수 확인
    if (!isEmailConfigured()) {
      console.warn('❌ 이메일 설정이 구성되지 않음. 이메일 발송을 건너뜁니다.')
      return { success: false, error: 'Email not configured' }
    }
    
    console.log('✅ Resend API 키 확인됨 (길이:', process.env.RESEND_API_KEY?.length, ')')

    const emailContent = `
새로운 견적 요청이 접수되었습니다.

=== 요청자 정보 ===
이름: ${data.requesterName}
전화번호: ${data.requesterPhone}
이메일: ${data.requesterEmail || '미제공'}
요청일시: ${data.requestDate}

=== 공사 정보 ===
공사명: ${data.projectName}
현장 위치: ${data.siteLocation}
공사 기간: ${data.constructionPeriod}

시공 범위:
${data.constructionScope}

공사 물량:
${data.constructionVolume}

시공 단열재:
${data.insulationMaterial || '미지정'}

시공 요청사항:
${data.specialRequirements || '없음'}

---
이 이메일은 단열/결로 시공 견적 요청 시스템에서 자동으로 발송되었습니다.
    `

    const { data: result, error } = await resend.emails.send({
      from: 'onboarding@resend.dev', // warmon.kr 도메인 인증 완료까지 임시 사용
      to: ['ppirongjsp@gmail.com'], // warmon.kr 도메인 인증 완료까지 임시 사용
      subject: `[견적 요청] ${data.projectName} - ${data.requesterName}`,
      text: emailContent,
      html: emailContent.replace(/\n/g, '<br>'),
    })

    if (error) {
      console.error('❌ 이메일 발송 실패:', error)
      return { success: false, error: error }
    }

    console.log('✅ 이메일 발송 성공! ID:', result?.id)
    return { success: true, messageId: result?.id }
  } catch (error) {
    console.error('💥 이메일 발송 예외 발생:', error)
    return { success: false, error: error }
  }
}

// 환경변수 확인 함수
export function isEmailConfigured() {
  return !!process.env.RESEND_API_KEY
}
