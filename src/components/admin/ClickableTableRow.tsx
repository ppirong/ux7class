"use client"

import type { ReactNode } from "react"
import { useRouter } from "next/navigation"

interface ClickableTableRowProps {
  href: string
  children: ReactNode
}

export default function ClickableTableRow({ href, children }: ClickableTableRowProps) {
  const router = useRouter()

  return (
    <tr
      className="border-b last:border-0 hover:bg-accent/40 cursor-pointer"
      onClick={() => router.push(href)}
    >
      {children}
    </tr>
  )
}
