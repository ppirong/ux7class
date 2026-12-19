import { auth } from "@clerk/nextjs/server"
import { redirect } from "next/navigation"

export async function requireMember(): Promise<string> {
  const { userId } = await auth()
  if (!userId) {
    redirect("/")
  }
  return userId
}

export async function getOptionalMemberId(): Promise<string | null> {
  const { userId } = await auth()
  return userId ?? null
}
