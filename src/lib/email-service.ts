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
    projectName: data.projectName,
    requesterEmail: data.requesterEmail
  })
  
  try {
    // 환경 변수 확인
    if (!isEmailConfigured()) {
      console.warn('❌ 이메일 설정이 구성되지 않음. 이메일 발송을 건너뜁니다.')
      return { success: false, error: 'Email not configured' }
    }
    
    console.log('✅ Resend API 키 확인됨 (길이:', process.env.RESEND_API_KEY?.length, ')')

    // 관리자용 이메일 내용
    const adminEmailContent = `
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

    // 사용자용 이메일 내용
    const userEmailContent = `
안녕하세요, ${data.requesterName}님!

견적 요청이 정상적으로 접수되었습니다.

=== 접수된 견적 요청 내용 ===
공사명: ${data.projectName}
현장 위치: ${data.siteLocation}
공사 기간: ${data.constructionPeriod}
요청일시: ${data.requestDate}

시공 범위:
${data.constructionScope}

공사 물량:
${data.constructionVolume}

시공 단열재:
${data.insulationMaterial || '미지정'}

시공 요청사항:
${data.specialRequirements || '없음'}

---
빠른 시일 내에 전문 시공업체에서 연락드릴 예정입니다.
문의사항이 있으시면 언제든지 연락주세요.

감사합니다.
단열/결로 시공 전문팀
    `

    const results = []

    // 1. 관리자에게 이메일 발송
    const { data: adminResult, error: adminError } = await resend.emails.send({
      from: 'onboarding@resend.dev', // warmon.kr 도메인 인증 완료까지 임시 사용
      to: ['ppirongjsp@gmail.com'], // warmon.kr 도메인 인증 완료까지 임시 사용
      subject: `[견적 요청] ${data.projectName} - ${data.requesterName}`,
      text: adminEmailContent,
      html: adminEmailContent.replace(/\n/g, '<br>'),
    })

    if (adminError) {
      console.error('❌ 관리자 이메일 발송 실패:', adminError)
      results.push({ type: 'admin', success: false, error: adminError })
    } else {
      console.log('✅ 관리자 이메일 발송 성공! ID:', adminResult?.id)
      results.push({ type: 'admin', success: true, messageId: adminResult?.id })
    }

    // 2. 사용자에게 이메일 발송 (이메일이 제공된 경우에만)
    if (data.requesterEmail) {
      const userEmailAddress = data.requesterEmail
      console.log('📧 사용자 이메일로도 발송 시작:', userEmailAddress)
      
      const { data: userResult, error: userError } = await resend.emails.send({
        from: 'onboarding@resend.dev', // warmon.kr 도메인 인증 완료까지 임시 사용
        to: [userEmailAddress],
        subject: `[견적 요청 접수 확인] ${data.projectName}`,
        text: userEmailContent,
        html: userEmailContent.replace(/\n/g, '<br>'),
      })

      if (userError) {
        console.error('❌ 사용자 이메일 발송 실패:', userError)
        results.push({ type: 'user', success: false, error: userError })
      } else {
        console.log('✅ 사용자 이메일 발송 성공! ID:', userResult?.id)
        results.push({ type: 'user', success: true, messageId: userResult?.id })
      }
    } else {
      console.log('ℹ️ 사용자 이메일이 제공되지 않아 사용자 이메일 발송을 건너뜁니다.')
      results.push({ type: 'user', success: false, error: 'No email provided' })
    }

    // 전체 결과 반환 (관리자 이메일이 성공하면 성공으로 간주)
    const adminSuccess = results.find(r => r.type === 'admin')?.success || false
    const userSuccess = results.find(r => r.type === 'user')?.success || false
    
    return { 
      success: adminSuccess, // 관리자 이메일 성공 여부가 주요 성공 기준
      messageId: results.find(r => r.type === 'admin')?.messageId,
      results: results,
      userEmailSent: userSuccess
    }
  } catch (error) {
    console.error('💥 이메일 발송 예외 발생:', error)
    return { success: false, error: error }
  }
}

// 환경변수 확인 함수
export function isEmailConfigured() {
  return !!process.env.RESEND_API_KEY
}
