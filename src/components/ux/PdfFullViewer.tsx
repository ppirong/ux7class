"use client"

import React, { useEffect, useRef, useState } from "react"
import Image from "next/image"
import { isHtmlReportFile } from "@/lib/report-file"

interface PdfFullViewerProps {
  fileUrl: string
  fileName: string | null
  htmlContent?: string | null
}

function getFileHint(fileUrl: string, fileName: string | null): string {
  return `${fileName ?? ""} ${fileUrl}`.toLowerCase()
}

function isPdfFile(fileUrl: string, fileName: string | null): boolean {
  return getFileHint(fileUrl, fileName).includes(".pdf")
}

function isImageFile(fileUrl: string, fileName: string | null): boolean {
  const hint = getFileHint(fileUrl, fileName)
  return [".png", ".jpg", ".jpeg", ".webp", ".gif"].some((ext) => hint.includes(ext))
}

export default function PdfFullViewer({
  fileUrl,
  fileName,
  htmlContent = null,
}: PdfFullViewerProps): React.ReactNode {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const pdfFile = isPdfFile(fileUrl, fileName)
  const imageFile = isImageFile(fileUrl, fileName)
  const htmlFile = isHtmlReportFile(fileUrl, fileName)

  useEffect(() => {
    let cancelled = false
    let observer: IntersectionObserver | null = null

    const renderPdf = async (): Promise<void> => {
      if (!pdfFile || htmlFile) {
        setIsLoading(false)
        return
      }

      setIsLoading(true)
      setErrorMessage(null)

      try {
        const pdfjs = await import("pdfjs-dist")
        pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs"
        const loadingTask = pdfjs.getDocument({ url: fileUrl })
        const pdf = await loadingTask.promise

        if (cancelled || !containerRef.current) {
          return
        }

        containerRef.current.innerHTML = ""

        const firstPage = await pdf.getPage(1)
        const scale = window.innerWidth < 768 ? 1.1 : 1.35
        const firstViewport = firstPage.getViewport({ scale })
        const placeholderHeight = Math.round(firstViewport.height)
        const renderedPages = new Set<number>()
        const pageWrappers: HTMLDivElement[] = []

        const renderPage = async (pageNumber: number): Promise<void> => {
          if (cancelled || renderedPages.has(pageNumber) || !containerRef.current) {
            return
          }
          renderedPages.add(pageNumber)

          const page = pageNumber === 1 ? firstPage : await pdf.getPage(pageNumber)
          if (cancelled) {
            return
          }

          const viewport = page.getViewport({ scale })
          const canvas = document.createElement("canvas")
          const context = canvas.getContext("2d")
          if (!context) {
            throw new Error("PDF 페이지를 표시할 수 없습니다.")
          }

          canvas.width = viewport.width
          canvas.height = viewport.height
          canvas.tabIndex = -1
          canvas.className = "w-full h-auto rounded-lg bg-white shadow-lg"

          await page.render({
            canvasContext: context,
            viewport,
          }).promise

          const wrapper = pageWrappers[pageNumber - 1]
          if (!cancelled && wrapper) {
            wrapper.style.minHeight = ""
            wrapper.replaceChildren(canvas)
          }
        }

        for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
          const wrapper = document.createElement("div")
          wrapper.dataset.page = String(pageNumber)
          wrapper.className = "mb-4"
          wrapper.style.minHeight = `${placeholderHeight}px`
          containerRef.current.appendChild(wrapper)
          pageWrappers.push(wrapper)
        }

        await renderPage(1)
        if (pdf.numPages >= 2) {
          await renderPage(2)
        }

        if (!cancelled) {
          setIsLoading(false)
        }

        observer = new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              if (!entry.isIntersecting) {
                continue
              }
              const pageNumber = Number(
                (entry.target as HTMLElement).dataset.page ?? "0"
              )
              if (pageNumber > 0) {
                void renderPage(pageNumber)
              }
            }
          },
          { rootMargin: "900px 0px" }
        )

        for (const wrapper of pageWrappers) {
          observer.observe(wrapper)
        }
      } catch (error) {
        if (!cancelled) {
          const message =
            error instanceof Error ? error.message : "PDF 내용을 불러오지 못했습니다."
          setErrorMessage(message)
          setIsLoading(false)
        }
      }
    }

    void renderPdf()

    return () => {
      cancelled = true
      observer?.disconnect()
    }
  }, [fileUrl, htmlFile, pdfFile])

  if (htmlFile) {
    if (!htmlContent) {
      return (
        <p className="text-gray-400">요약 보고서 HTML을 불러오지 못했습니다.</p>
      )
    }

    return (
      <iframe
        title={fileName ?? "UX 평가 요약 보고서"}
        srcDoc={htmlContent}
        sandbox="allow-popups allow-popups-to-escape-sandbox"
        className="h-[80vh] w-full rounded-xl border border-gray-700/50 bg-white"
      />
    )
  }

  if (imageFile) {
    return (
      <div className="relative w-full overflow-hidden rounded-xl border border-gray-700/50 bg-gray-900">
        <Image
          src={fileUrl}
          alt={fileName ?? "UX 평가 요약 보고서"}
          width={1200}
          height={1600}
          className="h-auto w-full object-contain"
          sizes="(max-width: 768px) 100vw, 1200px"
        />
      </div>
    )
  }

  if (!pdfFile) {
    return (
      <iframe
        title={fileName ?? "UX 평가 요약 보고서"}
        src={fileUrl}
        className="h-[80vh] w-full rounded-xl border border-gray-700/50 bg-white"
        loading="lazy"
      />
    )
  }

  return (
    <div className="space-y-4">
      {isLoading ? (
        <div className="flex items-center justify-center rounded-xl border border-gray-700/50 bg-gray-900/60 py-16">
          <div className="text-center space-y-3">
            <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-gray-600 border-t-blue-400" />
            <p className="text-gray-300">요약 보고서 PDF를 불러오고 있습니다...</p>
          </div>
        </div>
      ) : null}
      {errorMessage ? (
        <div className="space-y-4">
          <p className="text-sm text-red-400">{errorMessage}</p>
          <iframe
            title={fileName ?? "UX 평가 요약 보고서"}
            src={fileUrl}
            className="h-[80vh] w-full rounded-xl border border-gray-700/50 bg-white"
          />
        </div>
      ) : null}
      <div ref={containerRef} className="space-y-4" />
    </div>
  )
}
