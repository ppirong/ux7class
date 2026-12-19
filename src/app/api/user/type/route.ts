import { NextResponse } from 'next/server'
import { currentUser } from '@clerk/nextjs/server'
import { checkUserType } from '@/lib/user-type'
import { isAdminUser } from '@/db/queries/admins'

export async function GET() {
  try {
    const user = await currentUser()
    
    if (!user?.id) {
      return NextResponse.json({ isContractor: false, isAdmin: false }, { status: 200 })
    }

    const emails = user.emailAddresses
      .map((item) => item.emailAddress.trim().toLowerCase())
      .filter((email) => email.length > 0)

    const [{ isContractor }, isAdmin] = await Promise.all([
      checkUserType(user.id),
      isAdminUser({ clerkUserId: user.id, emails }),
    ])
    
    return NextResponse.json({ isContractor, isAdmin }, { status: 200 })
  } catch (error) {
    console.error('사용자 타입 확인 API 오류:', error)
    return NextResponse.json({ isContractor: false, isAdmin: false }, { status: 200 })
  }
}
