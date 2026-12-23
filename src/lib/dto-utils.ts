export function toISOString(value: Date | string): string {
  return typeof value === "string" ? value : value.toISOString()
}

export function toISOStringOrNull(value: Date | string | null | undefined): string | null {
  if (value === null || value === undefined) {
    return null
  }
  return toISOString(value)
}

export function toSafeNumber(value: unknown): number {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : 0
}

export function toSafeNullableNumber(value: unknown): number | null {
  if (value === null || value === undefined || value === "") {
    return null
  }
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : null
}

export function toSafeArray<T>(value: T[] | null | undefined): T[] {
  return Array.isArray(value) ? value : []
}

export function toRecord(value: unknown): Record<string, unknown> {
  if (typeof value === "object" && value !== null && !Array.isArray(value)) {
    return value as Record<string, unknown>
  }
  return {}
}

export function mapArraySafely<T, U>(
  array: T[] | null | undefined,
  mapFn: (item: T) => U
): U[] {
  return toSafeArray(array).map(mapFn)
}

export function isString(value: unknown): value is string {
  return typeof value === "string"
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
}
