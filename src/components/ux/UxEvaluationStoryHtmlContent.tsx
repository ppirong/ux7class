import React from "react"
import Image from "next/image"
import * as cheerio from "cheerio"
import type { AnyNode } from "domhandler"
import { isCheerioElement, sanitizeStoryHtml } from "@/lib/ux-story-html"

interface UxEvaluationStoryHtmlContentProps {
  html: string
}

function parseStyle(styleValue: string | undefined): React.CSSProperties | undefined {
  if (!styleValue) {
    return undefined
  }

  const style: React.CSSProperties = {}
  for (const declaration of styleValue.split(";")) {
    const separatorIndex = declaration.indexOf(":")
    if (separatorIndex <= 0) {
      continue
    }
    const property = declaration.slice(0, separatorIndex).trim().toLowerCase()
    const value = declaration.slice(separatorIndex + 1).trim()
    if (property === "color") {
      style.color = value
    }
    if (property === "background-color") {
      style.backgroundColor = value
    }
    if (property === "text-align") {
      if (value === "left" || value === "center" || value === "right" || value === "justify") {
        style.textAlign = value
      }
    }
  }

  return Object.keys(style).length > 0 ? style : undefined
}

function renderNodes(
  $: cheerio.CheerioAPI,
  nodes: AnyNode[],
  keyPrefix: string
): React.ReactNode[] {
  return nodes.map((node, index) => renderNode($, node, `${keyPrefix}-${index}`))
}

function renderNode(
  $: cheerio.CheerioAPI,
  node: AnyNode,
  key: string
): React.ReactNode {
  if (node.type === "text") {
    return node.data
  }
  if (!isCheerioElement(node)) {
    return null
  }

  const tagName = node.tagName.toLowerCase()
  const children = renderNodes($, $(node).contents().toArray(), key)
  const style = parseStyle(node.attribs.style)

  if (tagName === "br") {
    return <br key={key} />
  }
  if (tagName === "hr") {
    return <hr key={key} className="my-6 border-gray-700" />
  }
  if (tagName === "img") {
    const src = node.attribs.src ?? ""
    const alt = node.attribs.alt ?? "스토리 이미지"
    if (!src) {
      return null
    }
    return (
      <span key={key} className="my-6 block overflow-hidden rounded-xl">
        <Image
          src={src}
          alt={alt}
          width={1200}
          height={675}
          className="h-auto w-full object-cover"
        />
      </span>
    )
  }
  if (tagName === "video") {
    const src = node.attribs.src ?? ""
    if (!src) {
      return null
    }
    return (
      <video
        key={key}
        src={src}
        controls
        className="my-6 w-full rounded-xl bg-black"
      />
    )
  }
  if (tagName === "iframe") {
    const src = node.attribs.src ?? ""
    if (!src) {
      return null
    }
    return (
      <iframe
        key={key}
        src={src}
        title="스토리 동영상"
        allowFullScreen
        className="my-6 aspect-video w-full rounded-xl"
      />
    )
  }
  if (tagName === "a") {
    const href = node.attribs.href ?? "#"
    return (
      <a
        key={key}
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className="text-blue-400 underline underline-offset-2 hover:text-blue-300"
        style={style}
      >
        {children}
      </a>
    )
  }

  const classNameByTag: Record<string, string> = {
    p: "mb-4 leading-7 text-gray-200",
    h1: "mb-4 mt-8 text-3xl font-bold text-white",
    h2: "mb-3 mt-7 text-2xl font-bold text-white",
    h3: "mb-3 mt-6 text-xl font-semibold text-white",
    ul: "mb-4 list-disc space-y-2 pl-6 text-gray-200",
    ol: "mb-4 list-decimal space-y-2 pl-6 text-gray-200",
    li: "leading-7",
    blockquote: "mb-4 border-l-4 border-purple-500/60 pl-4 italic text-gray-300",
    strong: "font-semibold text-white",
    b: "font-semibold text-white",
    em: "italic",
    i: "italic",
    u: "underline",
    s: "line-through",
    strike: "line-through",
    mark: "rounded bg-yellow-400/30 px-1 text-white",
    code: "rounded bg-gray-800 px-1.5 py-0.5 text-sm text-teal-300",
    pre: "mb-4 overflow-x-auto rounded-xl bg-gray-950 p-4 text-sm text-gray-200",
    span: "",
    div: "mb-4",
  }

  const className = classNameByTag[tagName] ?? ""
  return React.createElement(tagName, { key, className, style }, children)
}

export default function UxEvaluationStoryHtmlContent({
  html,
}: UxEvaluationStoryHtmlContentProps): React.ReactNode {
  const sanitized = sanitizeStoryHtml(html)
  const $ = cheerio.load(sanitized)
  const nodes = $("body").contents().toArray()

  return <div className="story-content">{renderNodes($, nodes, "story")}</div>
}
