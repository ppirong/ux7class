import nodemailer from 'nodemailer'
import { google } from 'googleapis'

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

// OAuth2 클라이언트 설정
const OAuth2 = google.auth.OAuth2

async function createTransporter() {
  console.log('🔧 OAuth2 Transporter 생성 시작...')
  
  // 환경 변수 검증
  const requiredEnvs = {
    GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID,
    GOOGLE_CLIENT_SECRET: process.env.GOOGLE_CLIENT_SECRET,
    GOOGLE_REFRESH_TOKEN: process.env.GOOGLE_REFRESH_TOKEN,
    GMAIL_USER: process.env.GMAIL_USER,
  }

  for (const [key, value] of Object.entries(requiredEnvs)) {
    if (!value) {
      throw new Error(`환경 변수 ${key}가 설정되지 않았습니다.`)
    }
  }

  const oauth2Client = new OAuth2(
    process.env.GOOGLE_CLIENT_ID,
    process.env.GOOGLE_CLIENT_SECRET,
    'https://developers.google.com/oauthplayground'
  )

  oauth2Client.setCredentials({
    refresh_token: process.env.GOOGLE_REFRESH_TOKEN
  })

  try {
    console.log('🔑 Access Token 요청 중...')
    const accessTokenResponse = await oauth2Client.getAccessToken()
    const accessToken = accessTokenResponse.token

    if (!accessToken) {
      throw new Error('Access Token을 얻을 수 없습니다. Refresh Token을 확인하세요.')
    }

    console.log('✅ Access Token 획득 성공')

    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        type: 'OAuth2',
        user: process.env.GMAIL_USER,
        clientId: process.env.GOOGLE_CLIENT_ID,
        clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        refreshToken: process.env.GOOGLE_REFRESH_TOKEN,
        accessToken: accessToken as string,
      },
    })

    console.log('✅ Nodemailer Transporter 생성 완료')
    return transporter
  } catch (error) {
    console.error('❌ OAuth2 인증 실패:', error)
    
    // 구체적인 에러 메시지 제공
    if (error instanceof Error) {
      if (error.message.includes('unauthorized_client')) {
        console.error('💡 해결 방법: Google Cloud Console에서 OAuth 클라이언트 설정을 확인하세요.')
        console.error('   - Redirect URI가 https://developers.google.com/oauthplayground로 설정되어 있는지 확인')
        console.error('   - OAuth 동의 화면이 올바르게 설정되어 있는지 확인')
      } else if (error.message.includes('invalid_grant')) {
        console.error('💡 해결 방법: Refresh Token이 만료되었습니다. 새로 생성하세요.')
      }
    }
    
    throw error
  }
}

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
    
    console.log('✅ Gmail OAuth2 설정 확인됨')
    
    // OAuth2 transporter 생성
    const transporter = await createTransporter()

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
    try {
      const adminMailOptions = {
        from: process.env.GMAIL_USER,
        to: 'ppirongjsp@gmail.com',
        subject: `[견적 요청] ${data.projectName} - ${data.requesterName}`,
        text: adminEmailContent,
        html: adminEmailContent.replace(/\n/g, '<br>'),
      }

      const adminResult = await transporter.sendMail(adminMailOptions)
      console.log('✅ 관리자 이메일 발송 성공! ID:', adminResult.messageId)
      results.push({ type: 'admin', success: true, messageId: adminResult.messageId })
    } catch (adminError) {
      console.error('❌ 관리자 이메일 발송 실패:', adminError)
      results.push({ type: 'admin', success: false, error: adminError })
    }

    // 2. 사용자에게 이메일 발송 (이메일이 제공된 경우에만)
    if (data.requesterEmail) {
      const userEmailAddress = data.requesterEmail
      console.log('📧 사용자 이메일로도 발송 시작:', userEmailAddress)
      
      try {
        const userMailOptions = {
          from: process.env.GMAIL_USER,
          to: userEmailAddress,
          subject: `[견적 요청 접수 확인] ${data.projectName}`,
          text: userEmailContent,
          html: userEmailContent.replace(/\n/g, '<br>'),
        }

        const userResult = await transporter.sendMail(userMailOptions)
        console.log('✅ 사용자 이메일 발송 성공! ID:', userResult.messageId)
        results.push({ type: 'user', success: true, messageId: userResult.messageId })
      } catch (userError) {
        console.error('❌ 사용자 이메일 발송 실패:', userError)
        results.push({ type: 'user', success: false, error: userError })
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
  return !!(
    process.env.GMAIL_USER &&
    process.env.GOOGLE_CLIENT_ID &&
    process.env.GOOGLE_CLIENT_SECRET &&
    process.env.GOOGLE_REFRESH_TOKEN
  )
}

// 이메일 서비스 테스트 함수 (개발 환경에서만 사용)
export async function testEmailService() {
  console.log('🧪 이메일 서비스 테스트 시작...')
  
  // 환경 변수 확인
  const config = {
    GMAIL_USER: !!process.env.GMAIL_USER,
    GOOGLE_CLIENT_ID: !!process.env.GOOGLE_CLIENT_ID,
    GOOGLE_CLIENT_SECRET: !!process.env.GOOGLE_CLIENT_SECRET,
    GOOGLE_REFRESH_TOKEN: !!process.env.GOOGLE_REFRESH_TOKEN,
  }
  
  console.log('🔧 환경 변수 설정 상태:', config)
  
  if (!isEmailConfigured()) {
    console.error('❌ 이메일 설정이 완료되지 않았습니다.')
    return { success: false, error: 'Email configuration incomplete' }
  }
  
  try {
    // OAuth2 transporter 생성 테스트
    const transporter = await createTransporter()
    console.log('✅ OAuth2 transporter 생성 성공')
    
    // 연결 테스트
    await transporter.verify()
    console.log('✅ Gmail 서버 연결 테스트 성공')
    
    return { success: true, message: 'Email service test completed successfully' }
  } catch (error) {
    console.error('❌ 이메일 서비스 테스트 실패:', error)
    return { success: false, error: error }
  }
}
