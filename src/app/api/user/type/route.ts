import { NextResponse } from 'next/server'
import { auth, currentUser } from '@clerk/nextjs/server'
import { hasContractorByUserId } from '@/db/queries/contractors'
import { isAdminByClerkUserId, isAdminUser } from '@/db/queries/admins'

export async function GET() {
  try {
    const { userId } = await auth()

    if (!userId) {
      return NextResponse.json({ isContractor: false, isAdmin: false }, { status: 200 })
    }

    const [isContractor, isAdminById] = await Promise.all([
      hasContractorByUserId(userId),
      isAdminByClerkUserId(userId),
    ])

    if (isAdminById) {
      return NextResponse.json(
        { isContractor, isAdmin: true },
        {
          status: 200,
          headers: { "Cache-Control": "private, max-age=30" },
        }
      )
    }

    const user = await currentUser()
    const emails = (user?.emailAddresses ?? [])
      .map((item) => item.emailAddress.trim().toLowerCase())
      .filter((email) => email.length > 0)

    const isAdmin = await isAdminUser({ clerkUserId: userId, emails })

    return NextResponse.json(
      { isContractor, isAdmin },
      {
        status: 200,
        headers: { "Cache-Control": "private, max-age=30" },
      }
    )
  } catch (error) {
    console.error('사용자 타입 확인 API 오류:', error)
    return NextResponse.json({ isContractor: false, isAdmin: false }, { status: 200 })
  }
}
