"use client"

import * as React from "react"
import { CheckIcon, SearchIcon } from "lucide-react"
import { ProviderIcon, providers, providerNames, type Provider } from "@/components/ai/icons"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"

export default function ProviderGallery() {
  const [query, setQuery] = React.useState("")
  const [mono, setMono] = React.useState(false)
  const [feedback, setFeedback] = React.useState<{ copied?: Provider; message: string }>()
  React.useEffect(() => {
    if (!feedback) return
    const timer = setTimeout(() => setFeedback(undefined), 1800)
    return () => clearTimeout(timer)
  }, [feedback])

  const copy = async (provider: Provider) => {
    const jsx = `<ProviderIcon provider="${provider}"${mono ? ' variant="mono"' : ""} />`
    try {
      await navigator.clipboard.writeText(jsx)
      setFeedback({ copied: provider, message: `Copied ${providerNames[provider]} JSX` })
    } catch {
      setFeedback({ message: jsx })
    }
  }

  const matches = providers.filter((key) => `${key} ${providerNames[key]}`.toLowerCase().includes(query.trim().toLowerCase()))
  return (
    <div className="@container w-full max-w-[780px] rounded-lg bg-card p-4">
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <InputGroup className="min-w-36 flex-1">
          <InputGroupAddon><SearchIcon aria-hidden /></InputGroupAddon>
          <InputGroupInput type="search" placeholder="Search" aria-label="Search providers" value={query} onChange={(event) => setQuery(event.target.value)} />
        </InputGroup>
        <Tabs value={mono ? "mono" : "color"} onValueChange={(value) => setMono(value === "mono")}>
          <TabsList aria-label="Icon style">
            <TabsTrigger value="color">Color</TabsTrigger>
            <TabsTrigger value="mono">Mono</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>
      <div className="grid max-h-96 grid-cols-3 gap-1 overflow-y-auto mask-b-from-[calc(100%-1.5rem)] p-1 pb-6 @sm:grid-cols-5 @xl:grid-cols-7">
        {matches.map((key) => (
          <button
            key={key}
            type="button"
            aria-label={`Copy ${providerNames[key]} JSX`}
            onClick={() => copy(key)}
            className="press focus-ring flex min-w-0 flex-col items-center gap-2 rounded-md px-1 py-3 text-caption transition-[background-color,scale] ease-out-soft hover:bg-wash"
          >
            {feedback?.copied === key ? <CheckIcon aria-hidden className="size-7 text-ok" /> : <ProviderIcon provider={key} variant={mono ? "mono" : "color"} size={28} />}
            <span className="w-full truncate">{providerNames[key]}</span>
          </button>
        ))}
      </div>
      <p role="status" className="mt-2 text-center text-caption break-words text-muted-foreground select-all">
        {feedback?.message ?? (matches.length ? "Select an icon to copy JSX" : "No matching providers")}
      </p>
    </div>
  )
}
