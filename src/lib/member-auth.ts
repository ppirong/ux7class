import { cache } from "react"
import { auth } from "@clerk/nextjs/server"
import { redirect } from "next/navigation"

export const getOptionalMemberId = cache(async (): Promise<string | null> => {
  const { userId } = await auth()
  return userId ?? null
})

export async function requireMember(): Promise<string> {
  const userId = await getOptionalMemberId()
  if (!userId) {
    redirect("/")
  }
  return userId
}
