import nodemailer from 'nodemailer'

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

// Gmail App Password를 사용한 간단한 transporter 생성
async function createSimpleTransporter() {
  console.log('📧 Gmail App Password Transporter 생성 중...')
  
  // 환경 변수 확인
  if (!process.env.GMAIL_USER || !process.env.GMAIL_APP_PASSWORD) {
    throw new Error('GMAIL_USER 또는 GMAIL_APP_PASSWORD 환경 변수가 설정되지 않았습니다.')
  }

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.GMAIL_USER,
      pass: process.env.GMAIL_APP_PASSWORD,
    },
  })

  console.log('✅ Gmail App Password Transporter 생성 완료')
  return transporter
}

export async function sendQuoteRequestEmailSimple(data: QuoteRequestEmailData) {
  console.log('🚀 이메일 발송 시작 (App Password 방식):', { 
    requesterName: data.requesterName, 
    projectName: data.projectName,
    requesterEmail: data.requesterEmail
  })
  
  try {
    // 환경 변수 확인
    if (!isSimpleEmailConfigured()) {
      console.warn('❌ 이메일 설정이 구성되지 않음. 이메일 발송을 건너뜁니다.')
      return { success: false, error: 'Email not configured' }
    }
    
    console.log('✅ Gmail App Password 설정 확인됨')
    
    // Simple transporter 생성
    const transporter = await createSimpleTransporter()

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
믿을 수 있는 단열 시공 매칭 플랫폼 따온(따뜻한 온기에 머물다)
따온.kr warmon.kr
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

// 환경변수 확인 함수 (App Password 방식)
export function isSimpleEmailConfigured() {
  return !!(
    process.env.GMAIL_USER &&
    process.env.GMAIL_APP_PASSWORD
  )
}

export async function sendQuoteRequestUpdateEmailSimple(data: QuoteRequestEmailData) {
  console.log('🚀 견적 요청 수정 이메일 발송 시작 (App Password 방식):', { 
    requesterName: data.requesterName, 
    projectName: data.projectName,
    requesterEmail: data.requesterEmail
  })
  
  try {
    // 환경 변수 확인
    if (!isSimpleEmailConfigured()) {
      console.warn('❌ 이메일 설정이 구성되지 않음. 이메일 발송을 건너뜁니다.')
      return { success: false, error: 'Email not configured' }
    }
    
    console.log('✅ Gmail App Password 설정 확인됨')
    
    // Simple transporter 생성
    const transporter = await createSimpleTransporter()

    // 관리자용 이메일 내용 (수정됨 표시)
    const adminEmailContent = `
🔄 견적 요청이 수정되었습니다.

=== 요청자 정보 ===
이름: ${data.requesterName}
전화번호: ${data.requesterPhone}
이메일: ${data.requesterEmail || '미제공'}
수정일시: ${data.requestDate}

=== 수정된 공사 정보 ===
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
⚠️ 이 견적 요청은 고객에 의해 수정되었습니다. 수정된 내용을 확인해주세요.
이 이메일은 단열/결로 시공 견적 요청 시스템에서 자동으로 발송되었습니다.
    `

    // 사용자용 이메일 내용 (수정됨 표시)
    const userEmailContent = `
안녕하세요, ${data.requesterName}님!

견적 요청이 성공적으로 수정되었습니다. ✏️

=== 수정된 견적 요청 내용 ===
공사명: ${data.projectName}
현장 위치: ${data.siteLocation}
공사 기간: ${data.constructionPeriod}
수정일시: ${data.requestDate}

시공 범위:
${data.constructionScope}

공사 물량:
${data.constructionVolume}

시공 단열재:
${data.insulationMaterial || '미지정'}

시공 요청사항:
${data.specialRequirements || '없음'}

---
✅ 수정된 내용으로 전문 시공업체에서 다시 검토하여 연락드릴 예정입니다.
문의사항이 있으시면 언제든지 연락주세요.

감사합니다.
믿을 수 있는 단열 시공 매칭 플랫폼 따온(따뜻한 온기에 머물다)
따온.kr warmon.kr
    `

    const results = []

    // 1. 관리자에게 이메일 발송
    try {
      const adminMailOptions = {
        from: process.env.GMAIL_USER,
        to: 'ppirongjsp@gmail.com',
        subject: `[견적 요청 수정] ${data.projectName} - ${data.requesterName}`,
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
          subject: `[견적 요청 수정 완료] ${data.projectName}`,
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
    console.error('💥 견적 요청 수정 이메일 발송 예외 발생:', error)
    return { success: false, error: error }
  }
}

// 이메일 서비스 테스트 함수 (App Password 방식)
export async function testSimpleEmailService() {
  console.log('🧪 이메일 서비스 테스트 시작 (App Password 방식)...')
  
  // 환경 변수 확인
  const config = {
    GMAIL_USER: !!process.env.GMAIL_USER,
    GMAIL_APP_PASSWORD: !!process.env.GMAIL_APP_PASSWORD,
    GMAIL_USER_VALUE: process.env.GMAIL_USER, // 실제 값도 로그에 출력
  }
  
  console.log('🔧 환경 변수 설정 상태:', config)
  
  if (!isSimpleEmailConfigured()) {
    console.error('❌ 이메일 설정이 완료되지 않았습니다.')
    return { success: false, error: 'Email configuration incomplete' }
  }
  
  try {
    // Simple transporter 생성 테스트
    const transporter = await createSimpleTransporter()
    console.log('✅ Gmail App Password transporter 생성 성공')
    
    // 연결 테스트
    console.log('🔗 Gmail 서버 연결 테스트 중...')
    await transporter.verify()
    console.log('✅ Gmail 서버 연결 테스트 성공')
    
    return { success: true, message: 'Simple email service test completed successfully' }
  } catch (error) {
    console.error('❌ 이메일 서비스 테스트 실패:', error)
    
    // 구체적인 에러 정보 제공
    let errorMessage = 'Unknown error'
    if (error instanceof Error) {
      errorMessage = error.message
      console.error('❌ 에러 메시지:', error.message)
      console.error('❌ 에러 스택:', error.stack)
    }
    
    return { success: false, error: errorMessage }
  }
}
