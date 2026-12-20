"use client"

import * as React from "react"
import { cn } from "@/lib/utils"
import { useHighlightedCode } from "@/hooks/use-highlighted-code"
import {
  CodeBlock as CodeBlockRoot,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
  CodeBlockActions,
} from "@/components/ui/code-block"

type CodeBlockProps = Omit<React.ComponentProps<typeof CodeBlockRoot>, "children"> & {
  code: string
  language?: string
  filename?: string
  lineNumbers?: boolean
  wrap?: boolean
  showHeader?: boolean
}

function CodeBlock({
  code,
  language = "text",
  filename,
  lineNumbers = false,
  wrap = false,
  showHeader = true,
  className,
  ...props
}: CodeBlockProps) {
  const lines = useHighlightedCode(code, language)
  return (
    <CodeBlockRoot data-language={language} className={cn("not-prose", className)} {...props}>
      {showHeader ? (
        <CodeBlockHeader>
          <CodeBlockTitle>{filename ?? language}</CodeBlockTitle>
          <CodeBlockActions>
            <CodeBlockCopyButton value={code} />
          </CodeBlockActions>
        </CodeBlockHeader>
      ) : (
        <CodeBlockActions>
          <CodeBlockCopyButton value={code} />
        </CodeBlockActions>
      )}
      <CodeBlockContent lineNumbers={lineNumbers} wrap={wrap}>
        {lines.map((line, index) => (
          <CodeBlockLine key={index}>{line}</CodeBlockLine>
        ))}
      </CodeBlockContent>
    </CodeBlockRoot>
  )
}

export { CodeBlock }
export type { CodeBlockProps }
