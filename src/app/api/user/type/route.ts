import { NextResponse } from 'next/server'
import { currentUser } from '@clerk/nextjs/server'
import { checkUserType } from '@/lib/user-type'

export async function GET() {
  try {
    const user = await currentUser()
    
    if (!user?.id) {
      return NextResponse.json({ isContractor: false }, { status: 200 })
    }

    const { isContractor } = await checkUserType(user.id)
    
    return NextResponse.json({ isContractor }, { status: 200 })
  } catch (error) {
    console.error('사용자 타입 확인 API 오류:', error)
    return NextResponse.json({ isContractor: false }, { status: 200 })
  }
}
