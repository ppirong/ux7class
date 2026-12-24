import * as cheerio from "cheerio"
import type { AnyNode, Element } from "domhandler"

const ALLOWED_TAGS = new Set([
  "p",
  "br",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "s",
  "strike",
  "h1",
  "h2",
  "h3",
  "ul",
  "ol",
  "li",
  "blockquote",
  "a",
  "img",
  "video",
  "iframe",
  "span",
  "mark",
  "code",
  "pre",
  "hr",
  "div",
])

const ALLOWED_STYLE_PROPS = new Set(["color", "background-color", "text-align"])

function isSafeUrl(value: string, allowDataImage: boolean): boolean {
  const trimmed = value.trim()
  if (trimmed.length === 0) {
    return false
  }
  if (trimmed.startsWith("/") && !trimmed.startsWith("//")) {
    return true
  }
  try {
    const parsed = new URL(trimmed)
    if (parsed.protocol === "https:" || parsed.protocol === "http:") {
      return true
    }
    if (allowDataImage && parsed.protocol === "data:" && trimmed.startsWith("data:image/")) {
      return true
    }
    return false
  } catch {
    return false
  }
}

function isAllowedIframeSrc(value: string): boolean {
  try {
    const parsed = new URL(value)
    const host = parsed.hostname.replace(/^www\./, "")
    return (
      host === "youtube.com" ||
      host === "youtube-nocookie.com" ||
      host === "youtu.be" ||
      host === "player.vimeo.com"
    )
  } catch {
    return false
  }
}

function sanitizeStyle(value: string): string | null {
  const declarations = value
    .split(";")
    .map((item) => item.trim())
    .filter((item) => item.length > 0)
  const kept: string[] = []

  for (const declaration of declarations) {
    const separatorIndex = declaration.indexOf(":")
    if (separatorIndex <= 0) {
      continue
    }
    const property = declaration.slice(0, separatorIndex).trim().toLowerCase()
    const propertyValue = declaration.slice(separatorIndex + 1).trim()
    if (!ALLOWED_STYLE_PROPS.has(property) || propertyValue.length === 0) {
      continue
    }
    if (/expression|javascript|url\s*\(/i.test(propertyValue)) {
      continue
    }
    kept.push(`${property}: ${propertyValue}`)
  }

  return kept.length > 0 ? kept.join("; ") : null
}

function unwrapElement($: cheerio.CheerioAPI, element: Element): void {
  $(element).replaceWith($(element).contents())
}

function sanitizeElement($: cheerio.CheerioAPI, element: Element): void {
  const tagName = element.tagName.toLowerCase()
  if (!ALLOWED_TAGS.has(tagName)) {
    unwrapElement($, element)
    return
  }

  const attribs = { ...element.attribs }
  for (const attributeName of Object.keys(attribs)) {
    $(element).removeAttr(attributeName)
  }

  if (tagName === "a") {
    const href = attribs.href ?? ""
    if (isSafeUrl(href, false)) {
      $(element).attr("href", href)
      $(element).attr("target", "_blank")
      $(element).attr("rel", "noopener noreferrer")
    }
  }

  if (tagName === "img") {
    const src = attribs.src ?? ""
    if (!isSafeUrl(src, true)) {
      $(element).remove()
      return
    }
    $(element).attr("src", src)
    if (attribs.alt) {
      $(element).attr("alt", attribs.alt)
    }
  }

  if (tagName === "video") {
    const src = attribs.src ?? ""
    if (!isSafeUrl(src, false)) {
      $(element).remove()
      return
    }
    $(element).attr("src", src)
    $(element).attr("controls", "true")
  }

  if (tagName === "iframe") {
    const src = attribs.src ?? ""
    if (!isAllowedIframeSrc(src)) {
      $(element).remove()
      return
    }
    $(element).attr("src", src)
    $(element).attr("allowfullscreen", "true")
    $(element).attr(
      "allow",
      "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
    )
  }

  if (attribs.style) {
    const safeStyle = sanitizeStyle(attribs.style)
    if (safeStyle) {
      $(element).attr("style", safeStyle)
    }
  }
}

export function sanitizeStoryHtml(html: string): string {
  const $ = cheerio.load(html)
  const elements = $("body *").toArray().reverse()
  for (const node of elements) {
    if (node.type === "tag") {
      sanitizeElement($, node)
    }
  }
  return $("body").html() ?? ""
}

export interface ImportedStoryHtml {
  title: string | null
  content: string
}

export function prepareImportedStoryHtml(html: string): ImportedStoryHtml {
  const $ = cheerio.load(html)
  const documentTitle = $("title").first().text().replace(/\s+/g, " ").trim()
  const headingTitle = $("h1").first().text().replace(/\s+/g, " ").trim()
  $("script, style, noscript, link, meta").remove()
  const bodyHtml = $("body").html() ?? html
  const content = sanitizeStoryHtml(bodyHtml)
  const titleSource = documentTitle.length > 0 ? documentTitle : headingTitle

  return {
    title: titleSource.length > 0 ? titleSource.slice(0, 255) : null,
    content,
  }
}

export function storyHtmlToPlainText(html: string): string {
  const $ = cheerio.load(html)
  return $("body")
    .text()
    .replace(/\u00a0/g, " ")
    .replace(/\s+/g, " ")
    .trim()
}

export function excerptStoryText(plainText: string, maxLength = 300): string {
  if (plainText.length <= maxLength) {
    return plainText
  }
  return `${plainText.slice(0, maxLength)}...`
}

export function extractFirstStoryImageUrl(html: string): string | null {
  const $ = cheerio.load(html)
  const src = $("img").first().attr("src")?.trim() ?? ""
  if (src.length === 0 || src.startsWith("data:") || !isSafeUrl(src, false)) {
    return null
  }
  return src
}

export function isCheerioElement(node: AnyNode): node is Element {
  return node.type === "tag"
}
