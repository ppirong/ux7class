import type { User } from "@clerk/nextjs/server"
import { normalizeKoreanPhone } from "@/lib/payapp"

export function getClerkDisplayName(user: User): string {
  const fullName = user.fullName?.trim() ?? ""
  if (fullName) {
    return fullName
  }

  const combined = `${user.lastName ?? ""}${user.firstName ?? ""}`.trim()
  if (combined) {
    return combined
  }

  const username = user.username?.trim() ?? ""
  if (username) {
    return username
  }

  const email = user.primaryEmailAddress?.emailAddress.trim() ?? ""
  if (email) {
    return email
  }

  return "이름 없음"
}

export function getClerkPhoneNumber(user: User): string {
  const raw =
    user.primaryPhoneNumber?.phoneNumber ??
    user.phoneNumbers[0]?.phoneNumber ??
    ""
  return normalizeKoreanPhone(raw) ?? ""
}
