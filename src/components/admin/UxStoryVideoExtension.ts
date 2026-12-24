import { Node, mergeAttributes } from "@tiptap/core"

export const UxStoryVideo = Node.create({
  name: "uxStoryVideo",
  group: "block",
  atom: true,
  selectable: true,
  draggable: true,

  addAttributes() {
    return {
      src: {
        default: null,
      },
    }
  },

  parseHTML() {
    return [{ tag: "video" }]
  },

  renderHTML({ HTMLAttributes }) {
    return [
      "video",
      mergeAttributes(HTMLAttributes, {
        controls: "true",
      }),
    ]
  },
})
