import { NextResponse } from 'next/server'
import { testResendEmailService } from '@/lib/email-service-resend'

export async function GET() {
  try {
    // 환경 변수 디버깅 정보
    const envCheck = {
      RESEND_API_KEY: !!process.env.RESEND_API_KEY,
      NODE_ENV: process.env.NODE_ENV,
    }
    
    console.log('🔧 Resend 환경 변수 체크:', envCheck)
    
    const result = await testResendEmailService()
    
    return NextResponse.json({
      success: result.success,
      message: result.success ? result.message : 'Resend email service test failed',
      error: result.error || null,
      messageId: result.messageId || null,
      envCheck: envCheck,
      note: 'This uses Resend email service (updated from OAuth2)',
    })
  } catch (error) {
    console.error('Resend email test API error:', error)
    return NextResponse.json({
      success: false,
      message: 'Resend email service test failed',
      error: error instanceof Error ? error.message : 'Unknown error',
      envCheck: {
        RESEND_API_KEY: !!process.env.RESEND_API_KEY,
      }
    }, { status: 500 })
  }
}
