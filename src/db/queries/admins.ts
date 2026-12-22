import { db } from "@/db"
import { admins } from "@/db/schema"
import { eq, inArray } from "drizzle-orm"
import { DEFAULT_ADMIN_EMAIL } from "@/lib/ux-class-defaults"

export async function ensureDefaultAdmin(): Promise<void> {
  const existing = await db
    .select({ id: admins.id })
    .from(admins)
    .where(eq(admins.email, DEFAULT_ADMIN_EMAIL))
    .limit(1)

  if (existing.length === 0) {
    await db.insert(admins).values({
      email: DEFAULT_ADMIN_EMAIL,
    })
  }
}

export async function getAdminByEmail(email: string) {
  const rows = await db
    .select()
    .from(admins)
    .where(eq(admins.email, email.toLowerCase()))
    .limit(1)

  return rows[0] ?? null
}

export async function getAdminByEmails(emails: string[]) {
  const normalized = emails
    .map((email) => email.trim().toLowerCase())
    .filter((email) => email.length > 0)

  if (normalized.length === 0) {
    return null
  }

  const rows = await db
    .select()
    .from(admins)
    .where(inArray(admins.email, normalized))
    .limit(1)

  return rows[0] ?? null
}

export async function bindAdminClerkUserId(adminId: number, clerkUserId: string) {
  const [updated] = await db
    .update(admins)
    .set({
      clerkUserId,
      updatedAt: new Date(),
    })
    .where(eq(admins.id, adminId))
    .returning()

  return updated ?? null
}

export async function isAdminByClerkUserId(clerkUserId: string): Promise<boolean> {
  const rows = await db
    .select({ id: admins.id })
    .from(admins)
    .where(eq(admins.clerkUserId, clerkUserId))
    .limit(1)

  return rows.length > 0
}

export async function isAdminUser(params: {
  clerkUserId: string
  emails: string[]
}): Promise<boolean> {
  await ensureDefaultAdmin()

  const byEmail = await getAdminByEmails(params.emails)
  if (byEmail) {
    if (byEmail.clerkUserId !== params.clerkUserId) {
      await bindAdminClerkUserId(byEmail.id, params.clerkUserId)
    }
    return true
  }

  const byClerkId = await db
    .select({ id: admins.id })
    .from(admins)
    .where(eq(admins.clerkUserId, params.clerkUserId))
    .limit(1)

  return byClerkId.length > 0
}
