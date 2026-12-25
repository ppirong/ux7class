import { del, head } from "@vercel/blob"

export async function getBlobFileSize(url: string | null | undefined): Promise<number | null> {
  if (!url) {
    return null
  }

  try {
    const metadata = await head(url)
    return metadata.size
  } catch (error) {
    console.error("blob 파일 크기 조회 실패:", error)
    return null
  }
}

export async function deleteBlobFile(url: string | null | undefined): Promise<void> {
  if (!url) {
    return
  }

  try {
    await del(url)
  } catch (error) {
    const message = error instanceof Error ? error.message.toLowerCase() : ""
    if (message.includes("not found") || message.includes("404")) {
      return
    }
    throw error
  }
}

export function isManagedReportBlobUrl(url: string): boolean {
  return url.includes("blob.vercel-storage.com") && url.includes("/ux-reports/")
}

export async function getBlobHtmlContent(
  url: string | null | undefined
): Promise<string | null> {
  if (!url || !isManagedReportBlobUrl(url)) {
    return null
  }

  try {
    const response = await fetch(url, { cache: "no-store" })
    if (!response.ok) {
      return null
    }
    return await response.text()
  } catch (error) {
    console.error("blob HTML 조회 실패:", error)
    return null
  }
}
