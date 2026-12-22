"use client"

import * as React from "react"
import { PlayIcon, SquareIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { CopyButton } from "@/components/ui/copy-button"
import { Input } from "@/components/ui/input"
import { NativeSelect, NativeSelectOption } from "@/components/ui/native-select"
import { SecretField } from "@/components/ui/secret-field"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { snippets } from "@/components/templates/api-reference-code"
import { BASE_URL, KEY_VARIABLE, type ApiEndpoint, type ApiParam, type ApiReply, type ApiSender, type ApiValue } from "@/components/templates/api-reference-data"
import { Code, IDLE, ResponsePanel, reduceRun } from "@/components/templates/api-reference-response"

type Values = Record<string, ApiValue>

const isEmpty = (value: ApiValue | undefined) => value === undefined || value === ""

function buildRequest(endpoint: ApiEndpoint, values: Values) {
  const query = new URLSearchParams()
  const body: Values = {}
  let path = endpoint.path
  for (const { name, type, in: where = "body" } of endpoint.params) {
    const raw = values[name]
    if (where === "path") {
      if (!isEmpty(raw)) path = path.replace(`{${name}}`, encodeURIComponent(String(raw)))
    } else if (!isEmpty(raw)) {
      const value = type === "number" ? Number(raw) : raw
      if (where === "query") query.set(name, String(value))
      // A switch that is off is the same as leaving the field out, so the code stays short.
      else if (value !== false) body[name] = value
    }
  }
  return { path: query.size ? `${path}?${query}` : path, body }
}

function ParamField({ param, value, error, onChange }: { param: ApiParam; value: ApiValue | undefined; error?: string; onChange: (value: ApiValue) => void }) {
  const id = React.useId()
  const shared = { id, "aria-invalid": !!error || undefined, "aria-describedby": error ? `${id}-error` : undefined, "data-param": param.name }
  const text = String(value ?? "")
  const label = (
    <label htmlFor={id} className="flex items-baseline gap-2 font-mono text-caption font-medium">
      {param.name}
      <span className="font-sans font-normal text-muted-foreground">{param.required ? "Required" : ""}</span>
    </label>
  )
  if (param.type === "boolean") {
    return (
      <div className="col-span-2 flex min-h-9 items-center justify-between gap-3">
        {label}
        <Switch {...shared} checked={value === true} onCheckedChange={onChange} />
      </div>
    )
  }
  return (
    <div className={cn("flex min-w-0 flex-col gap-1.5", param.type !== "number" && "col-span-2")}>
      {label}
      {param.options ? (
        <NativeSelect {...shared} value={text} onChange={(event) => onChange(event.target.value)} className="w-full">
          {param.options.map((option) => (
            <NativeSelectOption key={option} value={option}>
              {option}
            </NativeSelectOption>
          ))}
        </NativeSelect>
      ) : param.multiline ? (
        <Textarea {...shared} rows={2} value={text} onChange={(event) => onChange(event.target.value)} className="min-h-16" />
      ) : (
        <Input {...shared} inputMode={param.type === "number" ? "decimal" : undefined} placeholder={param.fallback} value={text} onChange={(event) => onChange(event.target.value)} />
      )}
      {error && (
        <p id={`${id}-error`} className="text-caption text-destructive-ink">
          {error}
        </p>
      )}
    </div>
  )
}

type ApiConsoleProps = {
  endpoint: ApiEndpoint
  apiKey: string
  onApiKeyChange: (key: string) => void
  /** Offers this key to people who have none. */
  testKey?: string
  onSend: ApiSender
  defaultReply?: ApiReply[]
  className?: string
}

/** Edits one request, sends it and shows what comes back. Give it a key per endpoint, so each starts fresh. */
function ApiConsole({ endpoint, apiKey, onApiKeyChange, testKey, onSend, defaultReply = [], className }: ApiConsoleProps) {
  const form = React.useRef<HTMLFormElement>(null)
  const controller = React.useRef<AbortController>(null)
  const keyId = React.useId()
  const [values, setValues] = React.useState<Values>(() => Object.fromEntries(endpoint.params.flatMap((param) => (param.sample === undefined ? [] : [[param.name, param.sample]]))))
  const [errors, setErrors] = React.useState<Record<string, string>>({})
  const [run, dispatch] = React.useReducer(reduceRun, defaultReply, (replies) => replies.reduce(reduceRun, IDLE))
  const busy = run.phase === "sending" || run.phase === "streaming"
  const { path, body } = buildRequest(endpoint, values)
  const code = snippets({ endpoint, url: BASE_URL + path, body, keyVariable: KEY_VARIABLE })
  const [tab, setTab] = React.useState("fields")
  const shown = code.find((snippet) => snippet.id === tab)

  React.useEffect(() => () => controller.current?.abort(), [])

  // Fields live on their own tab, so the tab opens before the field can take focus.
  const complain = (next: Record<string, string>) => {
    setErrors(next)
    setTab("fields")
    requestAnimationFrame(() => form.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus())
  }

  const send = async () => {
    const next: Record<string, string> = {}
    if (!apiKey.trim()) next.key = testKey ? "Add your key, or use the test key." : "Add your key first."
    for (const param of endpoint.params) {
      const value = values[param.name]
      if (param.required && (isEmpty(value) || !String(value).trim())) next[param.name] = "This field is required."
      else if (param.type === "number" && !isEmpty(value) && Number.isNaN(Number(value))) next[param.name] = "Write a number, such as 256."
    }
    if (Object.keys(next).length) return complain(next)
    setErrors({})
    controller.current?.abort()
    const { signal } = (controller.current = new AbortController())
    dispatch({ type: "send" })
    try {
      for await (const reply of onSend({ endpoint, apiKey: apiKey.trim(), path, body }, signal)) {
        if (signal.aborted) return
        dispatch(reply)
        if (reply.type === "error" && reply.param) setErrors({ [reply.param]: reply.message })
        if (reply.type === "error" && reply.code === "invalid_key") setErrors({ key: reply.message })
      }
    } catch (reason) {
      if (!signal.aborted) dispatch({ type: "lost", message: reason instanceof Error ? reason.message : "The request did not get through." })
    }
  }

  const stop = () => {
    controller.current?.abort()
    dispatch({ type: "stop" })
  }

  return (
    <form
      ref={form}
      noValidate
      aria-label={`Try ${endpoint.title}`}
      onSubmit={(event) => {
        event.preventDefault()
        if (busy) stop()
        else void send()
      }}
      onKeyDown={(event) => {
        if (event.key !== "Enter" || !(event.metaKey || event.ctrlKey) || busy) return
        event.preventDefault()
        void send()
      }}
      className={cn("@container flex min-w-0 flex-col gap-2 rounded-xl bg-card p-2", className)}
    >
      <div className="flex flex-col gap-2 rounded-lg p-2">
        <div className="flex min-h-5 items-center justify-between gap-3">
          <label htmlFor={keyId} className="text-caption font-medium">
            API key
          </label>
          {testKey && apiKey !== testKey && (
            <Button
              type="button"
              variant="link"
              className="h-5 px-0 text-caption"
              onClick={() => {
                onApiKeyChange(testKey)
                setErrors(({ key: _, ...rest }) => rest)
                document.getElementById(keyId)?.focus()
              }}
            >
              Use a test key
            </Button>
          )}
        </div>
        <SecretField
          id={keyId}
          placeholder="rs-live-"
          value={apiKey}
          onChange={(event) => {
            onApiKeyChange(event.target.value)
            setErrors(({ key: _, ...rest }) => rest)
          }}
          aria-invalid={!!errors.key || undefined}
          message={errors.key && <span className="text-destructive-ink">{errors.key}</span>}
        />
      </div>

      <Tabs value={tab} onValueChange={setTab} className="gap-3 px-2">
        <div className="flex items-center gap-2">
          <TabsList aria-label="Request">
            <TabsTrigger value="fields">Fields</TabsTrigger>
            {code.map((snippet) => (
              <TabsTrigger key={snippet.id} value={snippet.id}>
                {snippet.label}
              </TabsTrigger>
            ))}
          </TabsList>
          <CopyButton value={(shown ?? code[0]).code} size="icon-sm" aria-label={`Copy as ${(shown ?? code[0]).label}`} className="ms-auto" />
        </div>
        <TabsContent value="fields" className="grid grid-cols-2 items-start gap-x-3 gap-y-4 rounded-md">
          {endpoint.params.length === 0 && <p className="col-span-2 rounded-md bg-wash-faint px-4 py-3 text-ui font-normal text-muted-foreground">This request needs nothing but your key.</p>}
          {endpoint.params.map((param) => (
            <ParamField
              key={param.name}
              param={param}
              value={values[param.name]}
              error={errors[param.name]}
              onChange={(value) => {
                setValues({ ...values, [param.name]: value })
                setErrors(({ [param.name]: _, ...rest }) => rest)
              }}
            />
          ))}
        </TabsContent>
        {code.map((snippet) => (
          <TabsContent key={snippet.id} value={snippet.id} className="rounded-md">
            <Code code={snippet.code} language={snippet.language} label={`${snippet.label} code`} />
          </TabsContent>
        ))}
      </Tabs>

      <div className="px-2 pt-2 pb-3">
        <Button type="submit" size="lg" className="w-full">
          {busy ? <SquareIcon data-icon="inline-start" aria-hidden className="size-3! fill-current" /> : <PlayIcon data-icon="inline-start" aria-hidden className="size-3.5! fill-current" />}
          {busy ? "Stop" : "Send request"}
        </Button>
      </div>
      <div className="border-t border-border px-1 pt-3 pb-2">
        <ResponsePanel run={run} errors={endpoint.errors} />
      </div>
    </form>
  )
}

export { ApiConsole }
