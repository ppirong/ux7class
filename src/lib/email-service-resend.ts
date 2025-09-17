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

// Resend 클라이언트 생성
function createResendClient() {
  const apiKey = process.env.RESEND_API_KEY
  
  if (!apiKey) {
    throw new Error('RESEND_API_KEY 환경 변수가 설정되지 않았습니다.')
  }
  
  return new Resend(apiKey)
}

export async function sendQuoteRequestEmailResend(data: QuoteRequestEmailData) {
  console.log('🚀 Resend 이메일 발송 시작:', { 
    requesterName: data.requesterName, 
    projectName: data.projectName,
    requesterEmail: data.requesterEmail
  })
  
  try {
    // 환경 변수 확인
    if (!isResendEmailConfigured()) {
      console.warn('❌ Resend 이메일 설정이 구성되지 않음. 이메일 발송을 건너뜁니다.')
      return { success: false, error: 'Resend email not configured' }
    }
    
    console.log('✅ Resend API 설정 확인됨')
    
    // Resend 클라이언트 생성
    const resend = createResendClient()

    // 관리자용 이메일 내용
    const adminEmailContent = `
<h2>새로운 견적 요청이 접수되었습니다</h2>

<h3>요청자 정보</h3>
<ul>
  <li><strong>이름:</strong> ${data.requesterName}</li>
  <li><strong>전화번호:</strong> ${data.requesterPhone}</li>
  <li><strong>이메일:</strong> ${data.requesterEmail || '미제공'}</li>
  <li><strong>요청일시:</strong> ${data.requestDate}</li>
</ul>

<h3>공사 정보</h3>
<ul>
  <li><strong>공사명:</strong> ${data.projectName}</li>
  <li><strong>현장 위치:</strong> ${data.siteLocation}</li>
  <li><strong>공사 기간:</strong> ${data.constructionPeriod}</li>
</ul>

<h3>시공 범위</h3>
<p style="white-space: pre-wrap;">${data.constructionScope}</p>

<h3>공사 물량</h3>
<p style="white-space: pre-wrap;">${data.constructionVolume}</p>

<h3>시공 단열재</h3>
<p>${data.insulationMaterial || '미지정'}</p>

<h3>시공 요청사항</h3>
<p style="white-space: pre-wrap;">${data.specialRequirements || '없음'}</p>

<hr>
<p><small>이 이메일은 단열/결로 시공 견적 요청 시스템에서 자동으로 발송되었습니다.</small></p>
    `

    // 사용자용 이메일 내용
    const userEmailContent = `
<h2>안녕하세요, ${data.requesterName}님!</h2>

<p>견적 요청이 정상적으로 접수되었습니다.</p>

<h3>접수된 견적 요청 내용</h3>
<ul>
  <li><strong>공사명:</strong> ${data.projectName}</li>
  <li><strong>현장 위치:</strong> ${data.siteLocation}</li>
  <li><strong>공사 기간:</strong> ${data.constructionPeriod}</li>
  <li><strong>요청일시:</strong> ${data.requestDate}</li>
</ul>

<h3>시공 범위</h3>
<p style="white-space: pre-wrap;">${data.constructionScope}</p>

<h3>공사 물량</h3>
<p style="white-space: pre-wrap;">${data.constructionVolume}</p>

<h3>시공 단열재</h3>
<p>${data.insulationMaterial || '미지정'}</p>

<h3>시공 요청사항</h3>
<p style="white-space: pre-wrap;">${data.specialRequirements || '없음'}</p>

<hr>
<p>빠른 시일 내에 전문 시공업체에서 연락드릴 예정입니다.<br>
문의사항이 있으시면 언제든지 연락주세요.</p>

<p>감사합니다.<br>
<strong>믿을 수 있는 단열 시공 매칭 플랫폼 따온(따뜻한 온기에 머물다)</strong><br>
따온.kr warmon.kr</p>
    `

    const results = []

    // 1. 관리자에게 이메일 발송
    try {
      const adminResult = await resend.emails.send({
        from: 'noreply@따온.kr <noreply@warm-it-is.com>',
        to: ['ppirongjsp@gmail.com'],
        subject: `[견적 요청] ${data.projectName} - ${data.requesterName}`,
        html: adminEmailContent,
      })

      console.log('✅ 관리자 이메일 발송 성공! ID:', adminResult.data?.id)
      results.push({ type: 'admin', success: true, messageId: adminResult.data?.id })
    } catch (adminError) {
      console.error('❌ 관리자 이메일 발송 실패:', adminError)
      results.push({ type: 'admin', success: false, error: adminError })
    }

    // 2. 사용자에게 이메일 발송 (이메일이 제공된 경우에만)
    if (data.requesterEmail) {
      const userEmailAddress = data.requesterEmail
      console.log('📧 사용자 이메일로도 발송 시작:', userEmailAddress)
      
      try {
        const userResult = await resend.emails.send({
          from: 'noreply@따온.kr <noreply@warm-it-is.com>',
          to: [userEmailAddress],
          subject: `[견적 요청 접수 확인] ${data.projectName}`,
          html: userEmailContent,
        })

        console.log('✅ 사용자 이메일 발송 성공! ID:', userResult.data?.id)
        results.push({ type: 'user', success: true, messageId: userResult.data?.id })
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
    console.error('💥 Resend 이메일 발송 예외 발생:', error)
    return { success: false, error: error }
  }
}

export async function sendQuoteRequestUpdateEmailResend(data: QuoteRequestEmailData) {
  console.log('🚀 견적 요청 수정 Resend 이메일 발송 시작:', { 
    requesterName: data.requesterName, 
    projectName: data.projectName,
    requesterEmail: data.requesterEmail
  })
  
  try {
    // 환경 변수 확인
    if (!isResendEmailConfigured()) {
      console.warn('❌ Resend 이메일 설정이 구성되지 않음. 이메일 발송을 건너뜁니다.')
      return { success: false, error: 'Resend email not configured' }
    }
    
    console.log('✅ Resend API 설정 확인됨')
    
    // Resend 클라이언트 생성
    const resend = createResendClient()

    // 관리자용 이메일 내용 (수정됨 표시)
    const adminEmailContent = `
<h2>🔄 견적 요청이 수정되었습니다</h2>

<h3>요청자 정보</h3>
<ul>
  <li><strong>이름:</strong> ${data.requesterName}</li>
  <li><strong>전화번호:</strong> ${data.requesterPhone}</li>
  <li><strong>이메일:</strong> ${data.requesterEmail || '미제공'}</li>
  <li><strong>수정일시:</strong> ${data.requestDate}</li>
</ul>

<h3>수정된 공사 정보</h3>
<ul>
  <li><strong>공사명:</strong> ${data.projectName}</li>
  <li><strong>현장 위치:</strong> ${data.siteLocation}</li>
  <li><strong>공사 기간:</strong> ${data.constructionPeriod}</li>
</ul>

<h3>시공 범위</h3>
<p style="white-space: pre-wrap;">${data.constructionScope}</p>

<h3>공사 물량</h3>
<p style="white-space: pre-wrap;">${data.constructionVolume}</p>

<h3>시공 단열재</h3>
<p>${data.insulationMaterial || '미지정'}</p>

<h3>시공 요청사항</h3>
<p style="white-space: pre-wrap;">${data.specialRequirements || '없음'}</p>

<hr>
<p><strong>⚠️ 이 견적 요청은 고객에 의해 수정되었습니다. 수정된 내용을 확인해주세요.</strong></p>
<p><small>이 이메일은 단열/결로 시공 견적 요청 시스템에서 자동으로 발송되었습니다.</small></p>
    `

    // 사용자용 이메일 내용 (수정됨 표시)
    const userEmailContent = `
<h2>안녕하세요, ${data.requesterName}님!</h2>

<p>견적 요청이 성공적으로 수정되었습니다. ✏️</p>

<h3>수정된 견적 요청 내용</h3>
<ul>
  <li><strong>공사명:</strong> ${data.projectName}</li>
  <li><strong>현장 위치:</strong> ${data.siteLocation}</li>
  <li><strong>공사 기간:</strong> ${data.constructionPeriod}</li>
  <li><strong>수정일시:</strong> ${data.requestDate}</li>
</ul>

<h3>시공 범위</h3>
<p style="white-space: pre-wrap;">${data.constructionScope}</p>

<h3>공사 물량</h3>
<p style="white-space: pre-wrap;">${data.constructionVolume}</p>

<h3>시공 단열재</h3>
<p>${data.insulationMaterial || '미지정'}</p>

<h3>시공 요청사항</h3>
<p style="white-space: pre-wrap;">${data.specialRequirements || '없음'}</p>

<hr>
<p>✅ 수정된 내용으로 전문 시공업체에서 다시 검토하여 연락드릴 예정입니다.<br>
문의사항이 있으시면 언제든지 연락주세요.</p>

<p>감사합니다.<br>
<strong>믿을 수 있는 단열 시공 매칭 플랫폼 따온(따뜻한 온기에 머물다)</strong><br>
따온.kr warmon.kr</p>
    `

    const results = []

    // 1. 관리자에게 이메일 발송
    try {
      const adminResult = await resend.emails.send({
        from: 'noreply@따온.kr <noreply@warm-it-is.com>',
        to: ['ppirongjsp@gmail.com'],
        subject: `[견적 요청 수정] ${data.projectName} - ${data.requesterName}`,
        html: adminEmailContent,
      })

      console.log('✅ 관리자 수정 이메일 발송 성공! ID:', adminResult.data?.id)
      results.push({ type: 'admin', success: true, messageId: adminResult.data?.id })
    } catch (adminError) {
      console.error('❌ 관리자 수정 이메일 발송 실패:', adminError)
      results.push({ type: 'admin', success: false, error: adminError })
    }

    // 2. 사용자에게 이메일 발송 (이메일이 제공된 경우에만)
    if (data.requesterEmail) {
      const userEmailAddress = data.requesterEmail
      console.log('📧 사용자 수정 이메일로도 발송 시작:', userEmailAddress)
      
      try {
        const userResult = await resend.emails.send({
          from: 'noreply@따온.kr <noreply@warm-it-is.com>',
          to: [userEmailAddress],
          subject: `[견적 요청 수정 완료] ${data.projectName}`,
          html: userEmailContent,
        })

        console.log('✅ 사용자 수정 이메일 발송 성공! ID:', userResult.data?.id)
        results.push({ type: 'user', success: true, messageId: userResult.data?.id })
      } catch (userError) {
        console.error('❌ 사용자 수정 이메일 발송 실패:', userError)
        results.push({ type: 'user', success: false, error: userError })
      }
    } else {
      console.log('ℹ️ 사용자 이메일이 제공되지 않아 사용자 수정 이메일 발송을 건너뜁니다.')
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
    console.error('💥 견적 요청 수정 Resend 이메일 발송 예외 발생:', error)
    return { success: false, error: error }
  }
}

// 환경변수 확인 함수 (Resend)
export function isResendEmailConfigured() {
  return !!process.env.RESEND_API_KEY
}

// Resend 이메일 서비스 테스트 함수
export async function testResendEmailService() {
  console.log('🧪 Resend 이메일 서비스 테스트 시작...')
  
  // 환경 변수 확인
  const config = {
    RESEND_API_KEY: !!process.env.RESEND_API_KEY,
  }
  
  console.log('🔧 환경 변수 설정 상태:', config)
  
  if (!isResendEmailConfigured()) {
    console.error('❌ Resend 이메일 설정이 완료되지 않았습니다.')
    return { success: false, error: 'Resend email configuration incomplete' }
  }
  
  try {
    // Resend 클라이언트 생성 테스트
    const resend = createResendClient()
    console.log('✅ Resend 클라이언트 생성 성공')
    
    // 테스트 이메일 발송
    console.log('🔗 테스트 이메일 발송 중...')
    const testResult = await resend.emails.send({
      from: 'noreply@따온.kr <noreply@warm-it-is.com>',
      to: ['ppirongjsp@gmail.com'],
      subject: '[테스트] Resend 이메일 서비스 테스트',
      html: `
        <h2>Resend 이메일 서비스 테스트</h2>
        <p>이메일 서비스가 정상적으로 작동하고 있습니다.</p>
        <p>테스트 시간: ${new Date().toLocaleString('ko-KR')}</p>
      `,
    })
    
    console.log('✅ 테스트 이메일 발송 성공! ID:', testResult.data?.id)
    
    return { success: true, message: 'Resend email service test completed successfully', messageId: testResult.data?.id }
  } catch (error) {
    console.error('❌ Resend 이메일 서비스 테스트 실패:', error)
    
    // 구체적인 에러 정보 제공
    let errorMessage = 'Unknown error'
    if (error instanceof Error) {
      errorMessage = error.message
      console.error('❌ 에러 메시지:', error.message)
    }
    
    return { success: false, error: errorMessage }
  }
}
