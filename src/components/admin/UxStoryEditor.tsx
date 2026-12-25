"use client"

import React, { useCallback, useEffect, useRef, useState } from "react"
import { EditorContent, useEditor } from "@tiptap/react"
import StarterKit from "@tiptap/starter-kit"
import Image from "@tiptap/extension-image"
import TextAlign from "@tiptap/extension-text-align"
import { TextStyle } from "@tiptap/extension-text-style"
import { Color } from "@tiptap/extension-color"
import Highlight from "@tiptap/extension-highlight"
import Youtube from "@tiptap/extension-youtube"
import Placeholder from "@tiptap/extension-placeholder"
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  Heading1,
  Heading2,
  Heading3,
  Highlighter,
  ImagePlus,
  Italic,
  Link as LinkIcon,
  List,
  ListOrdered,
  Quote,
  Redo,
  Strikethrough,
  Underline,
  Undo,
  Video,
} from "lucide-react"
import { toast } from "sonner"
import { Button } from "@/components/ui/button"
import { UxStoryVideo } from "@/components/admin/UxStoryVideoExtension"
import { uploadUxStoryMediaAction } from "@/app/actions/ux-story-admin-actions"

interface UxStoryEditorProps {
  value: string
  onChange: (html: string) => void
}

function ToolbarButton({
  active,
  disabled,
  onClick,
  children,
  label,
}: {
  active?: boolean
  disabled?: boolean
  onClick: () => void
  children: React.ReactNode
  label: string
}) {
  return (
    <Button
      type="button"
      variant="ghost"
      size="icon-sm"
      disabled={disabled}
      aria-label={label}
      title={label}
      onClick={onClick}
      className={active ? "bg-accent text-accent-foreground" : ""}
    >
      {children}
    </Button>
  )
}

export default function UxStoryEditor({
  value,
  onChange,
}: UxStoryEditorProps): React.ReactNode {
  const imageInputRef = useRef<HTMLInputElement | null>(null)
  const videoInputRef = useRef<HTMLInputElement | null>(null)
  const [isUploading, setIsUploading] = useState(false)
  const isApplyingContentRef = useRef(false)
  const hasLoadedInitialContentRef = useRef(false)
  const latestValueRef = useRef(value)
  latestValueRef.current = value

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [1, 2, 3] },
        link: {
          openOnClick: false,
          autolink: true,
        },
      }),
      TextStyle,
      Color,
      Highlight.configure({ multicolor: true }),
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      Image.configure({ allowBase64: false }),
      Youtube.configure({ controls: true, nocookie: true }),
      UxStoryVideo,
      Placeholder.configure({
        placeholder: "스토리 내용을 입력하세요. 사진, 동영상, 링크를 추가할 수 있습니다.",
      }),
    ],
    content: value,
    editorProps: {
      attributes: {
        class:
          "min-h-[360px] px-4 py-3 text-sm leading-7 text-white focus:outline-none",
      },
    },
    onCreate: ({ editor: currentEditor }) => {
      const initialContent = latestValueRef.current || "<p></p>"
      isApplyingContentRef.current = true
      currentEditor.commands.setContent(initialContent, { emitUpdate: false })
      isApplyingContentRef.current = false
      hasLoadedInitialContentRef.current = true
    },
    onUpdate: ({ editor: currentEditor }) => {
      if (!hasLoadedInitialContentRef.current || isApplyingContentRef.current) {
        return
      }
      onChange(currentEditor.getHTML())
    },
  })

  useEffect(() => {
    if (!editor || !hasLoadedInitialContentRef.current) {
      return
    }
    if (editor.getHTML() === value) {
      return
    }
    isApplyingContentRef.current = true
    editor.commands.setContent(value || "<p></p>", { emitUpdate: false })
    isApplyingContentRef.current = false
  }, [editor, value])

  const uploadMedia = useCallback(
    async (file: File, kind: "image" | "video"): Promise<void> => {
      if (!editor) {
        return
      }
      setIsUploading(true)
      try {
        const formData = new FormData()
        formData.set("file", file)
        const result = await uploadUxStoryMediaAction(formData)
        if (!result.success || !result.url) {
          toast.error(result.message)
          return
        }
        if (kind === "image") {
          editor.chain().focus().setImage({ src: result.url, alt: file.name }).run()
        } else {
          editor
            .chain()
            .focus()
            .insertContent({
              type: "uxStoryVideo",
              attrs: { src: result.url },
            })
            .run()
        }
      } catch (error) {
        console.error("스토리 미디어 업로드 오류:", error)
        toast.error("파일 업로드에 실패했습니다.")
      } finally {
        setIsUploading(false)
      }
    },
    [editor]
  )

  const handleSetLink = (): void => {
    if (!editor) {
      return
    }
    const previousUrl = editor.getAttributes("link").href
    const nextUrl = window.prompt("링크 URL을 입력하세요.", typeof previousUrl === "string" ? previousUrl : "https://")
    if (nextUrl === null) {
      return
    }
    const trimmed = nextUrl.trim()
    if (trimmed.length === 0) {
      editor.chain().focus().unsetLink().run()
      return
    }
    editor.chain().focus().extendMarkRange("link").setLink({ href: trimmed }).run()
  }

  const handleInsertYoutube = (): void => {
    if (!editor) {
      return
    }
    const url = window.prompt("YouTube 동영상 URL을 입력하세요.", "https://")
    if (!url) {
      return
    }
    editor.commands.setYoutubeVideo({ src: url.trim() })
  }

  if (!editor) {
    return (
      <div className="min-h-[420px] rounded-xl border border-border bg-background/60 p-4 text-sm text-muted-foreground">
        에디터를 불러오는 중...
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-background/70">
      <div className="flex flex-wrap items-center gap-1 border-b border-border bg-muted/40 p-2">
        <ToolbarButton
          label="실행 취소"
          disabled={!editor.can().undo()}
          onClick={() => editor.chain().focus().undo().run()}
        >
          <Undo />
        </ToolbarButton>
        <ToolbarButton
          label="다시 실행"
          disabled={!editor.can().redo()}
          onClick={() => editor.chain().focus().redo().run()}
        >
          <Redo />
        </ToolbarButton>
        <ToolbarButton
          label="제목 1"
          active={editor.isActive("heading", { level: 1 })}
          onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
        >
          <Heading1 />
        </ToolbarButton>
        <ToolbarButton
          label="제목 2"
          active={editor.isActive("heading", { level: 2 })}
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        >
          <Heading2 />
        </ToolbarButton>
        <ToolbarButton
          label="제목 3"
          active={editor.isActive("heading", { level: 3 })}
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
        >
          <Heading3 />
        </ToolbarButton>
        <ToolbarButton
          label="굵게"
          active={editor.isActive("bold")}
          onClick={() => editor.chain().focus().toggleBold().run()}
        >
          <Bold />
        </ToolbarButton>
        <ToolbarButton
          label="기울임"
          active={editor.isActive("italic")}
          onClick={() => editor.chain().focus().toggleItalic().run()}
        >
          <Italic />
        </ToolbarButton>
        <ToolbarButton
          label="밑줄"
          active={editor.isActive("underline")}
          onClick={() => editor.chain().focus().toggleUnderline().run()}
        >
          <Underline />
        </ToolbarButton>
        <ToolbarButton
          label="취소선"
          active={editor.isActive("strike")}
          onClick={() => editor.chain().focus().toggleStrike().run()}
        >
          <Strikethrough />
        </ToolbarButton>
        <ToolbarButton
          label="형광펜"
          active={editor.isActive("highlight")}
          onClick={() => editor.chain().focus().toggleHighlight({ color: "#facc15" }).run()}
        >
          <Highlighter />
        </ToolbarButton>
        <label className="ml-1 flex items-center gap-1 text-xs text-muted-foreground">
          글자색
          <input
            type="color"
            aria-label="글자색"
            className="h-7 w-7 cursor-pointer rounded border border-border bg-transparent"
            onChange={(event) => {
              editor.chain().focus().setColor(event.target.value).run()
            }}
          />
        </label>
        <ToolbarButton
          label="왼쪽 정렬"
          active={editor.isActive({ textAlign: "left" })}
          onClick={() => editor.chain().focus().setTextAlign("left").run()}
        >
          <AlignLeft />
        </ToolbarButton>
        <ToolbarButton
          label="가운데 정렬"
          active={editor.isActive({ textAlign: "center" })}
          onClick={() => editor.chain().focus().setTextAlign("center").run()}
        >
          <AlignCenter />
        </ToolbarButton>
        <ToolbarButton
          label="오른쪽 정렬"
          active={editor.isActive({ textAlign: "right" })}
          onClick={() => editor.chain().focus().setTextAlign("right").run()}
        >
          <AlignRight />
        </ToolbarButton>
        <ToolbarButton
          label="글머리 기호"
          active={editor.isActive("bulletList")}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
        >
          <List />
        </ToolbarButton>
        <ToolbarButton
          label="번호 목록"
          active={editor.isActive("orderedList")}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
        >
          <ListOrdered />
        </ToolbarButton>
        <ToolbarButton
          label="인용"
          active={editor.isActive("blockquote")}
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
        >
          <Quote />
        </ToolbarButton>
        <ToolbarButton label="링크" active={editor.isActive("link")} onClick={handleSetLink}>
          <LinkIcon />
        </ToolbarButton>
        <ToolbarButton
          label="사진 추가"
          disabled={isUploading}
          onClick={() => imageInputRef.current?.click()}
        >
          <ImagePlus />
        </ToolbarButton>
        <ToolbarButton
          label="동영상 파일 추가"
          disabled={isUploading}
          onClick={() => videoInputRef.current?.click()}
        >
          <Video />
        </ToolbarButton>
        <Button type="button" variant="ghost" size="sm" onClick={handleInsertYoutube}>
          YouTube
        </Button>
      </div>

      <EditorContent editor={editor} />

      <input
        ref={imageInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0]
          event.target.value = ""
          if (file) {
            void uploadMedia(file, "image")
          }
        }}
      />
      <input
        ref={videoInputRef}
        type="file"
        accept="video/mp4,video/webm,video/quicktime"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0]
          event.target.value = ""
          if (file) {
            void uploadMedia(file, "video")
          }
        }}
      />
    </div>
  )
}
