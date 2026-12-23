const KST_TIME_ZONE = "Asia/Seoul"
const KST_OFFSET = "+09:00"

interface DateTimeParts {
  year: string
  month: string
  day: string
  hour: string
  minute: string
  second: string
  millisecond: string
}

function pad(value: number, size: number): string {
  return String(value).padStart(size, "0")
}

function getKstDateTimeParts(date: Date): DateTimeParts {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: KST_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date)

  const lookup = (type: Intl.DateTimeFormatPartTypes): string =>
    parts.find((part) => part.type === type)?.value ?? ""

  return {
    year: lookup("year"),
    month: lookup("month"),
    day: lookup("day"),
    hour: lookup("hour"),
    minute: lookup("minute"),
    second: lookup("second"),
    millisecond: pad(date.getMilliseconds(), 3),
  }
}

function getLocalWallClockParts(date: Date): DateTimeParts {
  return {
    year: String(date.getFullYear()),
    month: pad(date.getMonth() + 1, 2),
    day: pad(date.getDate(), 2),
    hour: pad(date.getHours(), 2),
    minute: pad(date.getMinutes(), 2),
    second: pad(date.getSeconds(), 2),
    millisecond: pad(date.getMilliseconds(), 3),
  }
}

function parseWallClockParts(value: string): DateTimeParts | null {
  const match = value
    .trim()
    .match(
      /^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2}):(\d{2})(?:\.(\d{1,6}))?/
    )

  if (!match) {
    return null
  }

  const fraction = match[7] ?? "0"
  const millisecond = pad(Number(fraction.slice(0, 3).padEnd(3, "0")), 3)

  return {
    year: match[1] ?? "",
    month: match[2] ?? "",
    day: match[3] ?? "",
    hour: match[4] ?? "",
    minute: match[5] ?? "",
    second: match[6] ?? "",
    millisecond,
  }
}

function kstWallClockToDate(parts: DateTimeParts): Date {
  return new Date(
    `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}:${parts.second}.${parts.millisecond}${KST_OFFSET}`
  )
}

export function formatKstTimestamp(date: Date): string {
  const parts = getKstDateTimeParts(date)
  return `${parts.year}-${parts.month}-${parts.day} ${parts.hour}:${parts.minute}:${parts.second}.${parts.millisecond}`
}

export function parseKstTimestamp(value: Date | string): Date {
  if (value instanceof Date) {
    return kstWallClockToDate(getLocalWallClockParts(value))
  }

  const parts = parseWallClockParts(value)
  if (parts) {
    return kstWallClockToDate(parts)
  }

  return new Date(value)
}
