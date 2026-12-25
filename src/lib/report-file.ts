function stripQuery(value: string): string {
  const queryIndex = value.indexOf("?")
  if (queryIndex === -1) {
    return value
  }
  return value.slice(0, queryIndex)
}

export function hasHtmlFileExtension(value: string | null | undefined): boolean {
  if (!value) {
    return false
  }
  const normalized = stripQuery(value).trim().toLowerCase()
  return normalized.endsWith(".html") || normalized.endsWith(".htm")
}

export function isHtmlUploadFile(file: File): boolean {
  const mimeType = file.type.trim().toLowerCase()
  return (
    mimeType === "text/html" ||
    mimeType === "application/xhtml+xml" ||
    hasHtmlFileExtension(file.name)
  )
}

export function isHtmlReportFile(
  fileUrl: string,
  fileName: string | null | undefined
): boolean {
  return hasHtmlFileExtension(fileName) || hasHtmlFileExtension(fileUrl)
}
