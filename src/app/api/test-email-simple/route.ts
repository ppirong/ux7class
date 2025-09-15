import { NextResponse } from 'next/server'
import { testSimpleEmailService } from '@/lib/email-service-simple'

export async function GET() {
  try {
    // 환경 변수 디버깅 정보
    const envCheck = {
      GMAIL_USER: !!process.env.GMAIL_USER,
      GMAIL_APP_PASSWORD: !!process.env.GMAIL_APP_PASSWORD,
      NODE_ENV: process.env.NODE_ENV,
    }
    
    console.log('🔧 환경 변수 체크:', envCheck)
    
    const result = await testSimpleEmailService()
    
    return NextResponse.json({
      success: result.success,
      message: result.success ? result.message : 'Simple email service test failed',
      error: result.error || null,
      envCheck: envCheck,
      note: 'This uses Gmail App Password method (simpler alternative to OAuth2)',
    })
  } catch (error) {
    console.error('Simple email test API error:', error)
    return NextResponse.json({
      success: false,
      message: 'Simple email service test failed',
      error: error instanceof Error ? error.message : 'Unknown error',
      envCheck: {
        GMAIL_USER: !!process.env.GMAIL_USER,
        GMAIL_APP_PASSWORD: !!process.env.GMAIL_APP_PASSWORD,
      }
    }, { status: 500 })
  }
}
