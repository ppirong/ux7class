"use client"

import { useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { Plus } from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import type { ClientMajorCategoryManagementData } from "@/lib/admin-dto-mappers"
import {
  createGroupAction,
  createMajorCategoryAction,
} from "@/app/actions/admin-actions"

interface CreateGroupDialogProps {
  categories: ClientMajorCategoryManagementData[]
}

export default function CreateGroupDialog({ categories }: CreateGroupDialogProps) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [name, setName] = useState("")
  const [majorCategoryId, setMajorCategoryId] = useState("")
  const [midCategoryId, setMidCategoryId] = useState("")
  const [newMajorName, setNewMajorName] = useState("")
  const [showNewMajor, setShowNewMajor] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const selectedMajor = useMemo(
    () => categories.find((item) => String(item.id) === majorCategoryId) ?? null,
    [categories, majorCategoryId]
  )

  const midOptions = selectedMajor?.midCategories ?? []
  const hasMidCategories = midOptions.length > 0

  const resetForm = (): void => {
    setName("")
    setMajorCategoryId("")
    setMidCategoryId("")
    setNewMajorName("")
    setShowNewMajor(false)
  }

  const handleCreateMajor = async (): Promise<void> => {
    const result = await createMajorCategoryAction(newMajorName)
    if (!result.success) {
      toast.error(result.message)
      return
    }
    toast.success(result.message)
    setNewMajorName("")
    setShowNewMajor(false)
    if (result.id) {
      setMajorCategoryId(String(result.id))
      setMidCategoryId("")
    }
    router.refresh()
  }

  const handleSubmit = async (): Promise<void> => {
    if (!name.trim()) {
      toast.error("그룹 이름을 입력해주세요.")
      return
    }
    if (!majorCategoryId) {
      toast.error("대 카테고리를 선택해주세요.")
      return
    }
    if (hasMidCategories && !midCategoryId) {
      toast.error("중 카테고리를 선택해주세요.")
      return
    }

    setIsSubmitting(true)
    const result = await createGroupAction({
      name: name.trim(),
      majorCategoryId: Number(majorCategoryId),
      midCategoryId: hasMidCategories ? Number(midCategoryId) : null,
    })
    setIsSubmitting(false)

    if (!result.success) {
      toast.error(result.message)
      return
    }

    toast.success(result.message)
    resetForm()
    setOpen(false)
    router.refresh()
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen: boolean) => {
        setOpen(nextOpen)
        if (!nextOpen) {
          resetForm()
        }
      }}
    >
      <DialogTrigger asChild>
        <Button>
          <Plus className="w-4 h-4" />
          그룹 생성
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>그룹 생성</DialogTitle>
          <DialogDescription>
            그룹 이름과 카테고리를 선택해 새 그룹을 등록합니다.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="group-name">그룹 이름</Label>
            <Input
              id="group-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="그룹 이름을 입력하세요"
            />
          </div>

          <div className="space-y-2">
            <Label>대 카테고리</Label>
            <Select
              value={majorCategoryId}
              onValueChange={(value: string) => {
                setMajorCategoryId(value)
                setMidCategoryId("")
              }}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="대 카테고리를 선택하세요" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((category) => (
                  <SelectItem key={category.id} value={String(category.id)}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <button
              type="button"
              className="text-sm text-blue-400 hover:text-blue-300"
              onClick={() => setShowNewMajor((prev) => !prev)}
            >
              + 새 대 카테고리 추가
            </button>
            {showNewMajor && (
              <div className="flex gap-2">
                <Input
                  value={newMajorName}
                  onChange={(event) => setNewMajorName(event.target.value)}
                  placeholder="새 대 카테고리 이름"
                />
                <Button type="button" variant="secondary" onClick={handleCreateMajor}>
                  추가
                </Button>
              </div>
            )}
          </div>

          <div className="space-y-2">
            <Label>중 카테고리</Label>
            {hasMidCategories ? (
              <Select value={midCategoryId} onValueChange={setMidCategoryId}>
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="중 카테고리를 선택하세요" />
                </SelectTrigger>
                <SelectContent>
                  {midOptions.map((category) => (
                    <SelectItem key={category.id} value={String(category.id)}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : (
              <div className="h-9 rounded-md border border-input px-3 flex items-center text-sm text-muted-foreground">
                없음
              </div>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => setOpen(false)}>
            취소
          </Button>
          <Button type="button" onClick={handleSubmit} disabled={isSubmitting}>
            {isSubmitting ? "생성 중..." : "생성"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
