"use client"

import * as React from "react"
import { ChevronDownIcon, RefreshCwIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

type RegenerateModel = { id: string; name: string; icon?: React.ReactNode }

type RegenerateMenuProps = {
  models: RegenerateModel[]
  /** The model that wrote this reply. It takes the first row, as Try again. */
  current: string
  onRegenerate: (modelId: string) => void
  disabled?: boolean
}

/** Goes inside MessageActions, in place of its onRegenerate button. */
function RegenerateMenu({ models, current, onRegenerate, disabled }: RegenerateMenuProps) {
  const others = models.filter((model) => model.id !== current)
  const name = models.find((model) => model.id === current)?.name
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        disabled={disabled}
        render={
          <Button
            type="button"
            variant="ghost"
            size="sm"
            data-regenerate-menu
            aria-label="Regenerate"
            className="gap-0.5 px-1.5 text-ink-3 hover:text-foreground aria-expanded:text-foreground"
          />
        }
      >
        <RefreshCwIcon aria-hidden />
        <ChevronDownIcon aria-hidden className="size-3" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-60">
        <DropdownMenuItem onClick={() => onRegenerate(current)}>
          <RefreshCwIcon aria-hidden />
          <span className="shrink-0">Try again</span>
          {name && <span className="ml-auto min-w-0 truncate text-muted-foreground">{name}</span>}
        </DropdownMenuItem>
        {others.length > 0 && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuLabel>Answer with another model</DropdownMenuLabel>
              {others.map((model) => (
                <DropdownMenuItem key={model.id} onClick={() => onRegenerate(model.id)}>
                  {model.icon && <span aria-hidden className="grid size-4 shrink-0 place-items-center">{model.icon}</span>}
                  <span className="min-w-0 truncate">{model.name}</span>
                </DropdownMenuItem>
              ))}
            </DropdownMenuGroup>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export { RegenerateMenu }
export type { RegenerateMenuProps, RegenerateModel }
