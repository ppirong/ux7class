import { sql } from "drizzle-orm"
import { customType } from "drizzle-orm/pg-core"
import { formatKstTimestamp, parseKstTimestamp } from "@/lib/kst-timestamp"

export const kstNow = sql`timezone('Asia/Seoul', now())`

export const kstTimestamp = customType<{
  data: Date
  driverData: Date | string
}>({
  dataType() {
    return "timestamp"
  },
  toDriver(value: Date): string {
    return formatKstTimestamp(value)
  },
  fromDriver(value: Date | string): Date {
    return parseKstTimestamp(value)
  },
})
