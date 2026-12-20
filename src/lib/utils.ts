import { createCn } from "cn/config"

export const cn = createCn({
  extend: {
    classGroups: {
      "font-size": [{ text: ["meta", "caption", "ui", "label", "prose", "title", "heading", "figure", "display"] }],
      shadow: [{ shadow: ["ring", "ring-inset", "float", "focus"] }],
      rounded: [{ rounded: ["dot"] }],
      ease: [{ ease: ["out-soft", "pop", "spring", "fold", "squeeze", "drain"] }],
    },
  },
})
