"use client"

import { useEffect, useState, useSyncExternalStore } from "react"
import { CheckIcon, CopyIcon, CircleAlertIcon } from "lucide-react"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { cn } from "@/lib/utils"
import {
  getInstallCommand,
  getShadcnCommand,
  INSTALL_MANAGER_KEY,
  INSTALL_MANAGERS,
  isPackageManager,
  type PackageManager,
} from "@/components/sections/install-command-data"

const managerListeners = new Set<() => void>()

function subscribeToManager(listener: () => void) {
  managerListeners.add(listener)
  const onStorage = (event: StorageEvent) => {
    if (event.key === INSTALL_MANAGER_KEY || event.key === null) listener()
  }
  window.addEventListener("storage", onStorage)
  return () => {
    managerListeners.delete(listener)
    window.removeEventListener("storage", onStorage)
  }
}

let temporary: PackageManager | undefined

function readManager(): PackageManager {
  if (temporary) return temporary
  try {
    const value = window.localStorage.getItem(INSTALL_MANAGER_KEY)
    return isPackageManager(value) ? value : "bun"
  } catch {
    return "bun" as const
  }
}

function saveManager(manager: PackageManager) {
  try {
    temporary = undefined
    window.localStorage.setItem(INSTALL_MANAGER_KEY, manager)
  } catch {
    temporary = manager
  }
  managerListeners.forEach((listener) => listener())
}

export function useInstallManager() {
  const manager = useSyncExternalStore(subscribeToManager, readManager, () => "bun" as const)
  return { manager, setManager: saveManager }
}

// A string is shown as it is. A component slug or arguments for the shadcn CLI get the package manager select.
export type InstallSource = string | { slug: string } | { args: string }

export function CopyCommand({ className, command: source }: { className?: string; command: InstallSource }) {
  const { manager, setManager } = useInstallManager()
  const command =
    typeof source === "string" ? source : "slug" in source ? getInstallCommand(source.slug, manager) : getShadcnCommand(source.args, manager)
  const [result, setResult] = useState<{ command: string; ok: boolean }>()
  const status = result?.command === command ? result : undefined

  useEffect(() => {
    if (!result) return
    const timer = setTimeout(() => setResult(undefined), 2000)
    return () => clearTimeout(timer)
  }, [result])

  async function copy() {
    try {
      await navigator.clipboard.writeText(command)
      setResult({ command, ok: true })
    } catch {
      setResult({ command, ok: false })
    }
  }

  return (
    <div className={cn("relative flex min-h-12 w-full max-w-[510px] min-w-0 items-center gap-3 rounded-xl bg-card px-2 py-1.5 text-left shadow-ring", className)}>
      {typeof source !== "string" && <Select value={manager} onValueChange={(value) => {
        if (isPackageManager(value)) setManager(value)
      }}>
        <SelectTrigger size="sm" aria-label="Package manager" className="h-8 shrink-0 gap-1 rounded-full bg-wash px-2.5 text-caption shadow-none hover:bg-wash-firm">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {INSTALL_MANAGERS.map(({ id, label }) => <SelectItem key={id} value={id}>{label}</SelectItem>)}
        </SelectContent>
      </Select>}
      <code className="min-w-0 flex-1 font-mono text-caption leading-5 break-words select-all">{command}</code>
      <button type="button" aria-label="Copy install command" onClick={copy}
        className="press focus-ring hit-area grid size-8 shrink-0 place-items-center rounded-full text-ink-3 transition-[color,background-color,scale] duration-[160ms] ease-out-soft hover:bg-wash hover:text-foreground">
        {status ? status.ok ? <CheckIcon className="size-4" /> : <CircleAlertIcon className="size-4" /> : <CopyIcon className="size-4" />}
      </button>
      <span role="status" className={status && !status.ok ? "absolute inset-x-0 top-full mt-1 text-center text-caption" : "sr-only"}>
        {status && (status.ok ? "Install command copied" : "Copy failed. Select the command to copy it manually.")}
      </span>
    </div>
  )
}
