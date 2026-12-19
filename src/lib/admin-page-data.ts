import { getCategoryTreeForAdmin } from "@/db/queries/categories"
import { mapMajorCategoryManagementForClient } from "@/lib/admin-dto-mappers"
import type { ClientMajorCategoryManagementData } from "@/lib/admin-dto-mappers"

export async function loadAdminCategories(): Promise<ClientMajorCategoryManagementData[]> {
  const tree = await getCategoryTreeForAdmin()
  return tree.map((item) =>
    mapMajorCategoryManagementForClient(item.major, item.midCategories, item.groupCount)
  )
}

export function formatAdminDate(value: string): string {
  return new Date(value).toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  })
}
