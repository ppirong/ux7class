'use server'

import { z } from 'zod'
import { currentUser } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import { createQuoteRequest, updateQuoteRequest, deleteQuoteRequest } from '@/db/queries/quote-requests'
import { sendQuoteRequestEmailSimple as sendQuoteRequestEmail, sendQuoteRequestUpdateEmailSimple as sendQuoteRequestUpdateEmail } from '@/lib/email-service-simple'
import { QuoteRequestSchema, type QuoteRequestFormData } from '@/lib/quote-request-schema'

export async function createQuoteRequestAction(data: QuoteRequestFormData) {
  // 1. 데이터 검증
  const validatedData = QuoteRequestSchema.parse(data)
  
  // 2. 사용자 정보 확인 (로그인한 경우)
  const user = await currentUser()
  const userId = user?.id
  
  let quoteRequest
  
  try {
    // 3. 데이터베이스에 저장
    quoteRequest = await createQuoteRequest({
      ...validatedData,
      clerkUserId: userId || undefined,
    })
    
    // 4. 이메일 발송 (백그라운드에서 처리, 실패해도 진행)
    const emailData = {
      ...validatedData,
      // 빈 문자열인 경우 undefined로 변환하여 이메일 발송 로직에 명확히 전달
      requesterEmail: validatedData.requesterEmail && validatedData.requesterEmail.trim() !== '' 
        ? validatedData.requesterEmail.trim() 
        : undefined,
      requestDate: new Date().toLocaleString('ko-KR', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      }),
    }
    
    // 이메일 발송은 비동기로 처리하되 오류가 발생해도 전체 프로세스를 중단하지 않음
    console.log('📧 견적 요청 이메일 발송 시작...', {
      requesterEmail: emailData.requesterEmail,
      hasEmail: !!emailData.requesterEmail
    })
    sendQuoteRequestEmail(emailData)
      .then((result) => {
        if (result.success) {
          console.log('📬 관리자 이메일 발송 완료! 메시지 ID:', result.messageId)
          if (result.userEmailSent) {
            console.log('📬 사용자 이메일도 발송 완료!')
          } else if (validatedData.requesterEmail) {
            console.log('📬⚠️ 사용자 이메일 발송 실패 (관리자 이메일은 성공)')
          } else {
            console.log('📬ℹ️ 사용자 이메일 미제공으로 관리자에게만 발송')
          }
        } else {
          console.error('📬❌ 이메일 발송 실패:', result.error)
        }
      })
      .catch((emailError) => {
        console.error('📬💥 이메일 발송 예외:', emailError)
        // 이메일 발송 실패는 로그만 남기고 진행
      })
    
  } catch (error) {
    console.error('견적 요청 생성 실패:', error)
    
    if (error instanceof z.ZodError) {
      throw new Error('입력 정보를 확인해주세요.')
    }
    
    throw new Error('견적 요청 중 오류가 발생했습니다. 다시 시도해주세요.')
  }
  
  // 5. 성공 페이지로 리다이렉트 (try-catch 블록 밖에서)
  const isLoggedIn = !!userId
  const userEmail = validatedData.requesterEmail || ''
  
  const searchParams = new URLSearchParams({
    id: quoteRequest.id.toString(),
    isLoggedIn: isLoggedIn.toString(),
    ...(userEmail && !isLoggedIn && { email: userEmail })
  })
  
  redirect(`/quote-request/success?${searchParams.toString()}`)
}

export async function updateQuoteRequestAction(id: string, data: QuoteRequestFormData) {
  // 1. 사용자 인증 확인
  const user = await currentUser()
  if (!user?.id) {
    throw new Error('로그인이 필요합니다.')
  }
  
  // 2. 데이터 검증
  const validatedData = QuoteRequestSchema.parse(data)
  
  let quoteRequest
  
  try {
    // 3. 데이터베이스 업데이트
    quoteRequest = await updateQuoteRequest(id, user.id, {
      ...validatedData,
    })
    
    if (!quoteRequest) {
      throw new Error('견적 요청을 찾을 수 없거나 수정 권한이 없습니다.')
    }
    
    // 4. 수정 이메일 발송 (백그라운드에서 처리, 실패해도 진행)
    const emailData = {
      ...validatedData,
      // 빈 문자열인 경우 undefined로 변환하여 이메일 발송 로직에 명확히 전달
      requesterEmail: validatedData.requesterEmail && validatedData.requesterEmail.trim() !== '' 
        ? validatedData.requesterEmail.trim() 
        : undefined,
      requestDate: new Date().toLocaleString('ko-KR', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      }),
    }
    
    // 수정 이메일 발송은 비동기로 처리하되 오류가 발생해도 전체 프로세스를 중단하지 않음
    console.log('📧 견적 요청 수정 이메일 발송 시작...', {
      requesterEmail: emailData.requesterEmail,
      hasEmail: !!emailData.requesterEmail
    })
    sendQuoteRequestUpdateEmail(emailData)
      .then((result) => {
        if (result.success) {
          console.log('📬 관리자 수정 이메일 발송 완료! 메시지 ID:', result.messageId)
          if (result.userEmailSent) {
            console.log('📬 사용자 수정 이메일도 발송 완료!')
          } else if (validatedData.requesterEmail) {
            console.log('📬⚠️ 사용자 수정 이메일 발송 실패 (관리자 이메일은 성공)')
          } else {
            console.log('📬ℹ️ 사용자 이메일 미제공으로 관리자에게만 발송')
          }
        } else {
          console.error('📬❌ 수정 이메일 발송 실패:', result.error)
        }
      })
      .catch((emailError) => {
        console.error('📬💥 수정 이메일 발송 예외:', emailError)
        // 이메일 발송 실패는 로그만 남기고 진행
      })
    
  } catch (error) {
    console.error('견적 요청 수정 실패:', error)
    
    if (error instanceof z.ZodError) {
      throw new Error('입력 정보를 확인해주세요.')
    }
    
    throw new Error('견적 요청 수정 중 오류가 발생했습니다. 다시 시도해주세요.')
  }
  
  // 5. 목록 페이지로 리다이렉트 (try-catch 블록 밖에서)
  redirect('/quote-request/list?updated=true')
}

export async function deleteQuoteRequestAction(id: string) {
  // 1. 사용자 인증 확인
  const user = await currentUser()
  if (!user?.id) {
    throw new Error('로그인이 필요합니다.')
  }
  
  try {
    // 2. 데이터베이스에서 삭제
    await deleteQuoteRequest(id, user.id)
  } catch (error) {
    console.error('견적 요청 삭제 실패:', error)
    throw new Error('견적 요청 삭제 중 오류가 발생했습니다. 다시 시도해주세요.')
  }
  
  // 3. 목록 페이지로 리다이렉트 (try-catch 블록 밖에서)
  redirect('/quote-request/list')
}
