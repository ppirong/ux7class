"use client"

import { useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import {
  Check,
  FolderTree,
  Pencil,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import type { ClientMajorCategoryManagementData } from "@/lib/admin-dto-mappers"
import {
  createMajorCategoryAction,
  createMidCategoryAction,
  deleteMajorCategoryAction,
  deleteMidCategoryAction,
  updateMajorCategoryAction,
  updateMidCategoryAction,
} from "@/app/actions/admin-actions"

interface CategoryManagerProps {
  categories: ClientMajorCategoryManagementData[]
}

export default function CategoryManager({ categories }: CategoryManagerProps) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState("")
  const [selectedMajorId, setSelectedMajorId] = useState<number | null>(
    categories[0]?.id ?? null
  )
  const [newMajorName, setNewMajorName] = useState("")
  const [newMidName, setNewMidName] = useState("")
  const [editingMajorId, setEditingMajorId] = useState<number | null>(null)
  const [editingMajorName, setEditingMajorName] = useState("")
  const [editingMidId, setEditingMidId] = useState<number | null>(null)
  const [editingMidName, setEditingMidName] = useState("")
  const [deleteTarget, setDeleteTarget] = useState<{
    type: "major" | "mid"
    id: number
    name: string
    childCount: number
  } | null>(null)

  const filteredMajors = useMemo(() => {
    const keyword = query.trim().toLowerCase()
    if (!keyword) {
      return categories
    }
    return categories.filter((category) => {
      const majorMatch = category.name.toLowerCase().includes(keyword)
      const midMatch = category.midCategories.some((mid) =>
        mid.name.toLowerCase().includes(keyword)
      )
      return majorMatch || midMatch
    })
  }, [categories, query])

  const selectedMajor =
    categories.find((category) => category.id === selectedMajorId) ??
    filteredMajors[0] ??
    null

  const refresh = (): void => {
    router.refresh()
  }

  const handleCreateMajor = async (): Promise<void> => {
    const result = await createMajorCategoryAction(newMajorName)
    if (!result.success) {
      toast.error(result.message)
      return
    }
    toast.success(result.message)
    setNewMajorName("")
    if (result.id) {
      setSelectedMajorId(result.id)
    }
    refresh()
  }

  const handleCreateMid = async (): Promise<void> => {
    if (!selectedMajor) {
      toast.error("대 카테고리를 먼저 선택해주세요.")
      return
    }
    const result = await createMidCategoryAction(selectedMajor.id, newMidName)
    if (!result.success) {
      toast.error(result.message)
      return
    }
    toast.success(result.message)
    setNewMidName("")
    refresh()
  }

  const handleSaveMajor = async (): Promise<void> => {
    if (editingMajorId === null) {
      return
    }
    const result = await updateMajorCategoryAction(editingMajorId, editingMajorName)
    if (!result.success) {
      toast.error(result.message)
      return
    }
    toast.success(result.message)
    setEditingMajorId(null)
    refresh()
  }

  const handleSaveMid = async (): Promise<void> => {
    if (editingMidId === null) {
      return
    }
    const result = await updateMidCategoryAction(editingMidId, editingMidName)
    if (!result.success) {
      toast.error(result.message)
      return
    }
    toast.success(result.message)
    setEditingMidId(null)
    refresh()
  }

  const handleDelete = async (): Promise<void> => {
    if (!deleteTarget) {
      return
    }
    const result =
      deleteTarget.type === "major"
        ? await deleteMajorCategoryAction(deleteTarget.id)
        : await deleteMidCategoryAction(deleteTarget.id)

    if (!result.success) {
      toast.error(result.message)
      return
    }

    toast.success(result.message)
    if (deleteTarget.type === "major" && selectedMajorId === deleteTarget.id) {
      setSelectedMajorId(null)
    }
    setDeleteTarget(null)
    refresh()
  }

  return (
    <>
      <Button type="button" variant="outline" onClick={() => setOpen(true)}>
        <FolderTree className="w-4 h-4" />
        카테고리 관리
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-5xl max-h-[85vh] overflow-hidden">
          <DialogHeader>
            <DialogTitle>카테고리 관리</DialogTitle>
            <DialogDescription>
              왼쪽에서 대 카테고리를 고르고, 오른쪽에서 중 카테고리를 바로 추가·수정·삭제합니다.
            </DialogDescription>
          </DialogHeader>

          <div className="grid grid-cols-1 md:grid-cols-[280px_1fr] gap-4 min-h-[480px]">
            <div className="rounded-xl border bg-card/40 flex flex-col overflow-hidden">
              <div className="p-3 border-b space-y-2">
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-2.5 top-2.5 text-muted-foreground" />
                  <Input
                    value={query}
                    onChange={(event) => setQuery(event.target.value)}
                    placeholder="카테고리 검색"
                    className="pl-8"
                  />
                </div>
                <div className="flex gap-2">
                  <Input
                    value={newMajorName}
                    onChange={(event) => setNewMajorName(event.target.value)}
                    placeholder="새 대 카테고리"
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault()
                        void handleCreateMajor()
                      }
                    }}
                  />
                  <Button type="button" size="icon" onClick={() => void handleCreateMajor()}>
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>
              </div>
              <div className="flex-1 overflow-y-auto p-2 space-y-1">
                {filteredMajors.map((category) => {
                  const isSelected = selectedMajor?.id === category.id
                  const isEditing = editingMajorId === category.id
                  return (
                    <div
                      key={category.id}
                      className={`rounded-lg px-2 py-2 ${
                        isSelected ? "bg-accent" : "hover:bg-accent/50"
                      }`}
                    >
                      {isEditing ? (
                        <div className="flex items-center gap-1">
                          <Input
                            value={editingMajorName}
                            onChange={(event) => setEditingMajorName(event.target.value)}
                            className="h-8"
                          />
                          <Button type="button" size="icon-sm" variant="ghost" onClick={() => void handleSaveMajor()}>
                            <Check className="w-4 h-4" />
                          </Button>
                          <Button type="button" size="icon-sm" variant="ghost" onClick={() => setEditingMajorId(null)}>
                            <X className="w-4 h-4" />
                          </Button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            className="flex-1 text-left text-sm"
                            onClick={() => setSelectedMajorId(category.id)}
                          >
                            <div className="font-medium">{category.name}</div>
                            <div className="text-xs text-muted-foreground">
                              중 카테고리 {category.midCategories.length}개
                            </div>
                          </button>
                          <Button
                            type="button"
                            size="icon-sm"
                            variant="ghost"
                            onClick={() => {
                              setEditingMajorId(category.id)
                              setEditingMajorName(category.name)
                            }}
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </Button>
                          <Button
                            type="button"
                            size="icon-sm"
                            variant="ghost"
                            onClick={() =>
                              setDeleteTarget({
                                type: "major",
                                id: category.id,
                                name: category.name,
                                childCount: category.midCategories.length,
                              })
                            }
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>

            <div className="rounded-xl border bg-card/40 flex flex-col overflow-hidden">
              {selectedMajor ? (
                <>
                  <div className="p-4 border-b flex items-start justify-between gap-3">
                    <div>
                      <div className="text-lg font-semibold">{selectedMajor.name}</div>
                      <div className="text-sm text-muted-foreground mt-1">
                        연결된 그룹 {selectedMajor.groupCount}개
                      </div>
                    </div>
                    <Badge variant="secondary">
                      중 카테고리 {selectedMajor.midCategories.length}개
                    </Badge>
                  </div>
                  <div className="p-4 border-b flex gap-2">
                    <Input
                      value={newMidName}
                      onChange={(event) => setNewMidName(event.target.value)}
                      placeholder="새 중 카테고리 이름"
                      onKeyDown={(event) => {
                        if (event.key === "Enter") {
                          event.preventDefault()
                          void handleCreateMid()
                        }
                      }}
                    />
                    <Button type="button" onClick={() => void handleCreateMid()}>
                      <Plus className="w-4 h-4" />
                      추가
                    </Button>
                  </div>
                  <div className="flex-1 overflow-y-auto p-3 space-y-2">
                    {selectedMajor.midCategories.length === 0 ? (
                      <div className="h-full min-h-[180px] flex items-center justify-center text-sm text-muted-foreground">
                        이 대 카테고리에는 중 카테고리가 없습니다.
                      </div>
                    ) : (
                      selectedMajor.midCategories.map((mid) => {
                        const isEditing = editingMidId === mid.id
                        return (
                          <div
                            key={mid.id}
                            className="rounded-lg border px-3 py-2 flex items-center gap-2"
                          >
                            {isEditing ? (
                              <>
                                <Input
                                  value={editingMidName}
                                  onChange={(event) => setEditingMidName(event.target.value)}
                                  className="h-8"
                                />
                                <Button type="button" size="icon-sm" variant="ghost" onClick={() => void handleSaveMid()}>
                                  <Check className="w-4 h-4" />
                                </Button>
                                <Button type="button" size="icon-sm" variant="ghost" onClick={() => setEditingMidId(null)}>
                                  <X className="w-4 h-4" />
                                </Button>
                              </>
                            ) : (
                              <>
                                <div className="flex-1 text-sm font-medium">{mid.name}</div>
                                <Button
                                  type="button"
                                  size="icon-sm"
                                  variant="ghost"
                                  onClick={() => {
                                    setEditingMidId(mid.id)
                                    setEditingMidName(mid.name)
                                  }}
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                </Button>
                                <Button
                                  type="button"
                                  size="icon-sm"
                                  variant="ghost"
                                  onClick={() =>
                                    setDeleteTarget({
                                      type: "mid",
                                      id: mid.id,
                                      name: mid.name,
                                      childCount: 0,
                                    })
                                  }
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </Button>
                              </>
                            )}
                          </div>
                        )
                      })
                    )}
                  </div>
                </>
              ) : (
                <div className="flex-1 flex items-center justify-center text-sm text-muted-foreground">
                  왼쪽에서 대 카테고리를 선택하세요.
                </div>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={deleteTarget !== null} onOpenChange={(nextOpen) => !nextOpen && setDeleteTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>카테고리 삭제</DialogTitle>
            <DialogDescription>
              {deleteTarget
                ? `"${deleteTarget.name}"을(를) 삭제합니다. ${
                    deleteTarget.type === "major"
                      ? `중 카테고리 ${deleteTarget.childCount}개도 함께 삭제됩니다.`
                      : "이 작업은 되돌릴 수 없습니다."
                  }`
                : ""}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setDeleteTarget(null)}>
              취소
            </Button>
            <Button type="button" variant="destructive" onClick={() => void handleDelete()}>
              삭제
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  )
}
