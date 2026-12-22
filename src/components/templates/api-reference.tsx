"use client"

import * as React from "react"
import { BoxIcon, SearchIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import { NativeSelect, NativeSelectOptGroup, NativeSelectOption } from "@/components/ui/native-select"
import { ApiConsole } from "@/components/templates/api-reference-console"
import { ENDPOINTS, RECORDED, TEST_KEY, sampleSend, type ApiEndpoint, type ApiReply, type ApiSender } from "@/components/templates/api-reference-data"
import { EndpointDetails, EndpointIntro, Method } from "@/components/templates/api-reference-docs"

type ApiReferenceProps = Omit<React.ComponentProps<"div">, "children" | "onChange"> & {
  brand?: { name: string; mark?: React.ReactNode; href?: string }
  endpoints?: ApiEndpoint[]
  defaultEndpoint?: string
  onEndpointChange?: (id: string) => void
  defaultApiKey?: string
  /** A key anyone may use. Null hides the offer. */
  testKey?: string | null
  /** Makes the request and yields what comes back. Stop aborts the signal. */
  onSend?: ApiSender
  /** A reply to show on the first endpoint before anyone sends. */
  defaultReply?: ApiReply[]
}

const groupsOf = (endpoints: ApiEndpoint[]) => [...new Set(endpoints.map((endpoint) => endpoint.group))].map((name) => ({ name, endpoints: endpoints.filter((endpoint) => endpoint.group === name) }))

function Nav({ endpoints, active, onOpen }: { endpoints: ApiEndpoint[]; active: string; onOpen: (id: string) => void }) {
  const [query, setQuery] = React.useState("")
  const needle = query.trim().toLowerCase()
  const found = endpoints.filter((endpoint) => `${endpoint.title} ${endpoint.method} ${endpoint.path}`.toLowerCase().includes(needle))
  return (
    <nav aria-label="Endpoints" className="flex min-h-0 flex-col gap-5 overflow-y-auto px-3 pt-1 pb-8">
      <InputGroup className="shrink-0 bg-card">
        <InputGroupAddon>
          <SearchIcon />
        </InputGroupAddon>
        <InputGroupInput aria-label="Find an endpoint" placeholder="Find an endpoint" value={query} onChange={(event) => setQuery(event.target.value)} />
      </InputGroup>
      {groupsOf(found).map((group) => (
        <div key={group.name} className="flex flex-col gap-0.5">
          <h2 className="px-3 pb-1.5 text-caption font-medium text-muted-foreground">{group.name}</h2>
          <ul className="flex flex-col gap-0.5">
            {group.endpoints.map((endpoint) => (
              <li key={endpoint.id}>
                <button
                  type="button"
                  aria-current={endpoint.id === active ? "page" : undefined}
                  onClick={() => onOpen(endpoint.id)}
                  className="focus-ring flex min-h-9 w-full items-center gap-2 rounded-md px-3 text-left text-ui font-medium text-ink-64 transition-colors duration-[160ms] [--card:var(--pt-stage)] hover:bg-wash hover:text-foreground aria-[current]:bg-wash-firm aria-[current]:text-foreground"
                >
                  <span className={cn("min-w-0 flex-1 truncate", endpoint.deprecated && "line-through decoration-ink-36")}>{endpoint.title}</span>
                  {endpoint.deprecated && <span className="sr-only">, being removed</span>}
                  <Method method={endpoint.method} />
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}
      {!found.length && <p className="px-3 text-ui font-normal text-muted-foreground">No endpoint matches {"\u201c"}{query.trim()}{"\u201d"}.</p>}
    </nav>
  )
}

function ApiReference({
  brand = { name: "Russet", mark: <BoxIcon aria-hidden className="size-5" />, href: "#" },
  endpoints = ENDPOINTS,
  defaultEndpoint = endpoints[0]?.id,
  onEndpointChange,
  defaultApiKey = "",
  testKey = TEST_KEY,
  onSend = sampleSend,
  defaultReply = RECORDED,
  className,
  ...props
}: ApiReferenceProps) {
  const [active, setActive] = React.useState(defaultEndpoint)
  const [apiKey, setApiKey] = React.useState(defaultApiKey)
  const scroller = React.useRef<HTMLDivElement>(null)
  const heading = React.useRef<HTMLHeadingElement>(null)
  const endpoint = endpoints.find((item) => item.id === active) ?? endpoints[0]

  const open = (id: string) => {
    setActive(id)
    onEndpointChange?.(id)
    scroller.current?.scrollTo({ top: 0 })
    heading.current?.focus({ preventScroll: true })
  }

  if (!endpoint) return null

  return (
    <div data-slot="api-reference" className={cn("@container h-full min-h-0 w-full bg-stage text-foreground", className)} {...props}>
      <div className="flex h-full min-h-0 flex-col @5xl:grid @5xl:grid-cols-[248px_minmax(0,1fr)]">
        <div className="flex min-h-0 shrink-0 flex-col">
          <div className="flex h-16 shrink-0 items-center gap-3 px-4 @5xl:px-6">
            <a href={brand.href ?? "#"} className="focus-ring -mx-1 flex h-9 max-w-[45%] shrink-0 items-center gap-1.5 rounded-full px-1 font-display text-title font-semibold @5xl:max-w-full">
              {brand.mark}
              <span className="truncate">
                {brand.name}
                <span className="@max-sm:hidden"> API</span>
              </span>
            </a>
            <NativeSelect aria-label="Endpoint" value={endpoint.id} onChange={(event) => open(event.target.value)} className="ms-auto min-w-0 @5xl:hidden">
              {groupsOf(endpoints).map((group) => (
                <NativeSelectOptGroup key={group.name} label={group.name}>
                  {group.endpoints.map((item) => (
                    <NativeSelectOption key={item.id} value={item.id}>
                      {item.title}
                    </NativeSelectOption>
                  ))}
                </NativeSelectOptGroup>
              ))}
            </NativeSelect>
          </div>
          <div className="hidden min-h-0 flex-1 flex-col @5xl:flex">
            <Nav endpoints={endpoints} active={endpoint.id} onOpen={open} />
          </div>
        </div>

        <div ref={scroller} className="min-h-0 flex-1 overflow-y-auto">
          {/* One column reads intro, console, details. Two columns keep the console beside both. */}
          <div className="mx-auto grid max-w-[1120px] gap-x-8 gap-y-8 px-3 pt-4 pb-16 @3xl:grid-cols-[minmax(0,1fr)_minmax(0,400px)] @3xl:grid-rows-[auto_1fr] @3xl:px-5 @5xl:pt-8 @5xl:pe-6">
            <div className="min-w-0 px-1">
              <EndpointIntro ref={heading} endpoint={endpoint} onOpen={open} />
            </div>
            <div className="min-w-0 @3xl:col-start-2 @3xl:row-span-2 @3xl:row-start-1">
              <ApiConsole
                key={endpoint.id}
                endpoint={endpoint}
                apiKey={apiKey}
                onApiKeyChange={setApiKey}
                testKey={testKey ?? undefined}
                onSend={onSend}
                defaultReply={endpoint.id === defaultEndpoint ? defaultReply : undefined}
              />
            </div>
            <div className="min-w-0 px-1">
              <EndpointDetails endpoint={endpoint} />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export { ApiReference }
export type { ApiReferenceProps }
