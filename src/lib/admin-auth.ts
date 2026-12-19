import { currentUser } from "@clerk/nextjs/server"
import { redirect } from "next/navigation"
import { isAdminUser } from "@/db/queries/admins"

export async function getCurrentUserEmails(): Promise<{
  clerkUserId: string | null
  emails: string[]
}> {
  const user = await currentUser()
  if (!user?.id) {
    return { clerkUserId: null, emails: [] }
  }

  const emails = user.emailAddresses
    .map((item) => item.emailAddress.trim().toLowerCase())
    .filter((email) => email.length > 0)

  return { clerkUserId: user.id, emails }
}

export async function checkIsCurrentUserAdmin(): Promise<boolean> {
  const { clerkUserId, emails } = await getCurrentUserEmails()
  if (!clerkUserId) {
    return false
  }

  return isAdminUser({ clerkUserId, emails })
}

export async function requireAdmin(): Promise<{
  clerkUserId: string
  emails: string[]
}> {
  const { clerkUserId, emails } = await getCurrentUserEmails()
  if (!clerkUserId) {
    redirect("/")
  }

  const isAdmin = await isAdminUser({ clerkUserId, emails })
  if (!isAdmin) {
    redirect("/")
  }

  return { clerkUserId, emails }
}
