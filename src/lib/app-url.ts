import { headers } from "next/headers"

function normalizeBaseUrl(value: string): string {
  return value.replace(/\/$/, "")
}

export async function getRequestBaseUrl(): Promise<string> {
  const headerStore = await headers()
  const host =
    headerStore.get("x-forwarded-host")?.trim() ||
    headerStore.get("host")?.trim() ||
    ""
  const proto =
    headerStore.get("x-forwarded-proto")?.trim() ||
    (host.includes("localhost") || host.startsWith("127.0.0.1") ? "http" : "https")

  if (!host) {
    throw new Error("결제 완료 이동 URL을 만들 수 없습니다.")
  }

  return `${proto}://${host}`
}

export async function getFeedbackBaseUrl(): Promise<string> {
  const configured =
    process.env.PAYAPP_FEEDBACK_BASE_URL?.trim() ||
    process.env.NEXT_PUBLIC_APP_URL?.trim() ||
    ""

  if (configured) {
    return normalizeBaseUrl(configured)
  }

  return getRequestBaseUrl()
}

export async function getAppBaseUrl(): Promise<string> {
  return getFeedbackBaseUrl()
}

export function isLocalAppUrl(baseUrl: string): boolean {
  return (
    baseUrl.includes("localhost") ||
    baseUrl.includes("127.0.0.1") ||
    baseUrl.includes("0.0.0.0")
  )
}

export async function isFeedbackEndpointReachable(
  feedbackBaseUrl: string
): Promise<boolean> {
  try {
    const response = await fetch(`${feedbackBaseUrl}/api/payapp/feedback`, {
      method: "GET",
      cache: "no-store",
    })
    if (!response.ok) {
      return false
    }
    const text = await response.text()
    return text.includes("OK")
  } catch {
    return false
  }
}
