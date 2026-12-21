"use client"

import { useRouter } from "next/navigation"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

interface SortOption {
  value: string
  label: string
}

interface SortSelectProps {
  value: string
  options: readonly SortOption[]
  pathname: string
  paramName?: string
  extraParams?: Record<string, string>
}

export default function SortSelect({
  value,
  options,
  pathname,
  paramName = "sort",
  extraParams,
}: SortSelectProps) {
  const router = useRouter()

  return (
    <Select
      value={value}
      onValueChange={(nextValue: string) => {
        const params = new URLSearchParams()
        if (extraParams) {
          for (const [key, extraValue] of Object.entries(extraParams)) {
            params.set(key, extraValue)
          }
        }
        params.set(paramName, nextValue)
        router.push(`${pathname}?${params.toString()}`)
      }}
    >
      <SelectTrigger className="w-[220px] bg-background/60">
        <SelectValue placeholder="정렬순서" />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}
