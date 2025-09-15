import { NextResponse } from 'next/server'
import { testEmailService } from '@/lib/email-service'

export async function GET() {
  try {
    const result = await testEmailService()
    
    return NextResponse.json({
      success: result.success,
      message: result.success ? result.message : 'Email service test failed',
      error: result.error || null,
    })
  } catch (error) {
    console.error('Email test API error:', error)
    return NextResponse.json({
      success: false,
      message: 'Email service test failed',
      error: error instanceof Error ? error.message : 'Unknown error',
    }, { status: 500 })
  }
}
