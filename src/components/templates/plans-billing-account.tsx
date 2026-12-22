"use client"

import * as React from "react"
import { CheckIcon, CreditCardIcon, DownloadIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Field, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { DashboardPanel } from "@/components/dashboard/dashboard-panel"
import { DataTable, type DataTableColumn } from "@/components/dashboard/data-table"
import { usdCents, type Invoice, type PaymentMethod } from "@/components/templates/plans-billing-data"

const SAVE_MS = 800
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

type Container = React.RefObject<HTMLElement | null>

const brandOf = (digits: string) => (digits.startsWith("4") ? "Visa" : /^5[1-5]/.test(digits) ? "Mastercard" : /^3[47]/.test(digits) ? "Amex" : "Card")

const SHORT: Record<string, string> = { Visa: "Visa", Mastercard: "MC", Amex: "Amex" }

function CardGlyph({ brand }: { brand: string }) {
  return (
    <span aria-hidden className="grid h-9 w-12 shrink-0 place-items-center rounded-xs bg-wash text-meta font-medium tracking-wide text-ink-2 uppercase">
      {brand === "Card" ? <CreditCardIcon className="size-4 text-ink-3" /> : (SHORT[brand] ?? brand.slice(0, 4))}
    </span>
  )
}

type CardForm = { number: string; expires: string; cvc: string; name: string }

function cardErrors(form: CardForm) {
  const errors: Partial<Record<keyof CardForm, string>> = {}
  const digits = form.number.replace(/\D/g, "")
  if (digits.length < 15) errors.number = "Enter the full card number."
  const [mm, yy] = form.expires.split("/").map(Number)
  if (!/^\d{2}\/\d{2}$/.test(form.expires) || mm < 1 || mm > 12) errors.expires = "Use MM/YY."
  else {
    // Runs on submit, never during render, so reading the clock is safe.
    const now = new Date()
    const year = now.getUTCFullYear() % 100
    if (yy < year || (yy === year && mm < now.getUTCMonth() + 1)) errors.expires = "This card has expired."
  }
  if (!/^\d{3,4}$/.test(form.cvc)) errors.cvc = "3 or 4 digits."
  if (!form.name.trim()) errors.name = "Enter the name on the card."
  return errors
}

function PaymentMethodPanel({ method, onChange, container }: { method: PaymentMethod; onChange: (next: PaymentMethod) => void; container: Container }) {
  const [open, setOpen] = React.useState(false)
  const [form, setForm] = React.useState<CardForm>({ number: "", expires: "", cvc: "", name: method.name })
  const [errors, setErrors] = React.useState<ReturnType<typeof cardErrors>>({})
  const [saving, setSaving] = React.useState(false)

  React.useEffect(() => {
    if (!saving) return
    const timer = setTimeout(() => {
      const digits = form.number.replace(/\D/g, "")
      onChange({ brand: brandOf(digits), last4: digits.slice(-4), expires: form.expires, name: form.name.trim() })
      setSaving(false)
      setOpen(false)
    }, SAVE_MS)
    return () => clearTimeout(timer)
  }, [saving, form, onChange])

  const set = (key: keyof CardForm, value: string) => {
    if (key === "number") value = value.replace(/\D/g, "").slice(0, 16).replace(/(\d{4})(?=\d)/g, "$1 ")
    if (key === "expires") value = value.replace(/\D/g, "").slice(0, 4).replace(/^(\d{2})(\d)/, "$1/$2")
    if (key === "cvc") value = value.replace(/\D/g, "").slice(0, 4)
    setForm((prev) => ({ ...prev, [key]: value }))
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }))
  }

  const field = (key: keyof CardForm, label: string, extra: React.ComponentProps<"input">) => (
    <Field data-invalid={errors[key] ? true : undefined}>
      <FieldLabel htmlFor={`card-${key}`}>{label}</FieldLabel>
      <Input
        id={`card-${key}`}
        value={form[key]}
        onChange={(e) => set(key, e.target.value)}
        aria-invalid={errors[key] ? true : undefined}
        aria-describedby={errors[key] ? `card-${key}-error` : undefined}
        {...extra}
      />
      <FieldError id={`card-${key}-error`}>{errors[key]}</FieldError>
    </Field>
  )

  return (
    <DashboardPanel title="Payment method" description="Charged on each renewal and for upgrades">
      <div className="flex items-center gap-3">
        <CardGlyph brand={method.brand} />
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="truncate text-label font-medium text-foreground">
            {method.brand} ending in {method.last4}
          </span>
          <span className="truncate text-caption text-muted-foreground">Expires {method.expires}</span>
        </div>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => {
            setForm({ number: "", expires: "", cvc: "", name: method.name })
            setErrors({})
            setOpen(true)
          }}
        >
          Update
        </Button>
      </div>
      <Dialog open={open} onOpenChange={(next) => !saving && setOpen(next)}>
        <DialogContent container={container}>
          <DialogHeader>
            <DialogTitle>Update card</DialogTitle>
            <DialogDescription>The new card is used from your next charge. Nothing is charged now.</DialogDescription>
          </DialogHeader>
          <form
            id="card-form"
            noValidate
            className="flex flex-col gap-4"
            onSubmit={(event) => {
              event.preventDefault()
              const found = cardErrors(form)
              setErrors(found)
              if (Object.keys(found).length === 0) setSaving(true)
            }}
          >
            {field("number", "Card number", { inputMode: "numeric", autoComplete: "cc-number", placeholder: "1234 1234 1234 1234", autoFocus: true })}
            <div className="grid grid-cols-2 gap-3">
              {field("expires", "Expires", { inputMode: "numeric", autoComplete: "cc-exp", placeholder: "MM/YY" })}
              {field("cvc", "CVC", { inputMode: "numeric", autoComplete: "cc-csc", placeholder: "123" })}
            </div>
            {field("name", "Name on card", { autoComplete: "cc-name" })}
          </form>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setOpen(false)} disabled={saving}>
              Cancel
            </Button>
            <Button type="submit" form="card-form" loading={saving}>
              Save card
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DashboardPanel>
  )
}

function BillingEmailPanel({ email, onChange }: { email: string; onChange: (next: string) => void }) {
  const [value, setValue] = React.useState(email)
  const [error, setError] = React.useState<string | null>(null)
  const [state, setState] = React.useState<"idle" | "saving" | "saved">("idle")

  React.useEffect(() => {
    if (state !== "saving") return
    const timer = setTimeout(() => {
      onChange(value.trim())
      setState("saved")
    }, SAVE_MS)
    return () => clearTimeout(timer)
  }, [state, value, onChange])

  const dirty = value.trim() !== email
  return (
    <DashboardPanel title="Billing email" description="Invoices and receipts go here">
      <form
        noValidate
        className="flex flex-col gap-2"
        onSubmit={(event) => {
          event.preventDefault()
          if (!EMAIL_RE.test(value.trim())) return setError("Enter an email like billing@company.com.")
          setState("saving")
        }}
      >
        <div className="flex gap-2">
          <Input
            type="email"
            aria-label="Billing email"
            value={value}
            onChange={(e) => {
              setValue(e.target.value)
              setError(null)
              setState("idle")
            }}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "billing-email-error" : undefined}
            className="min-w-0 flex-1"
          />
          <Button type="submit" variant="secondary" disabled={!dirty} loading={state === "saving"} className="min-w-16">
            Save
          </Button>
        </div>
        <FieldError id="billing-email-error">{error}</FieldError>
        <p aria-live="polite" className="flex items-center empty:sr-only gap-1.5 text-caption text-muted-foreground">
          {state === "saved" && !dirty && (
            <>
              <CheckIcon aria-hidden className="size-3.5 text-ok" />
              Saved. The next invoice goes to {email}.
            </>
          )}
        </p>
      </form>
    </DashboardPanel>
  )
}

const STATUS = {
  paid: { label: "Paid", variant: "ok" },
  refunded: { label: "Refunded", variant: "secondary" },
  failed: { label: "Failed", variant: "destructive" },
} as const

function invoiceHref(invoice: Invoice) {
  const text = [`Poteto invoice ${invoice.id}`, `Date: ${invoice.label}`, `Item: ${invoice.description}`, `Amount: ${usdCents.format(invoice.amount)}`, `Status: ${STATUS[invoice.status].label}`].join("\n")
  return `data:text/plain;charset=utf-8,${encodeURIComponent(text)}`
}

const COLUMNS: DataTableColumn<Invoice>[] = [
  { id: "date", header: "Date", value: (r) => r.date, cell: (r) => <span className="whitespace-nowrap">{r.label}</span>, sortable: true, hideable: false },
  { id: "id", header: "Invoice", value: (r) => r.id, cell: (r) => <span className="font-mono text-caption text-muted-foreground">{r.id}</span> },
  { id: "description", header: "Description", value: (r) => r.description },
  { id: "amount", header: "Amount", value: (r) => r.amount, cell: (r) => usdCents.format(r.amount), sortable: true, align: "right" },
  { id: "status", header: "Status", value: (r) => STATUS[r.status].label, cell: (r) => <Badge variant={STATUS[r.status].variant}>{STATUS[r.status].label}</Badge> },
  {
    id: "download",
    header: "",
    hideable: false,
    align: "right",
    width: 52,
    cell: (r) => (
      <Button
        variant="ghost"
        size="icon-sm"
        nativeButton={false}
        render={<a href={invoiceHref(r)} download={`${r.id}.txt`} />}
        aria-label={`Download invoice ${r.id}`}
        className="text-ink-3 hover:text-foreground"
      >
        <DownloadIcon aria-hidden />
      </Button>
    ),
  },
]

function InvoicesPanel({ invoices }: { invoices: Invoice[] }) {
  return (
    <DashboardPanel title="Invoices" description="Download any invoice as a file">
      <DataTable
        label="Invoices"
        columns={COLUMNS}
        data={invoices}
        getRowId={(r) => r.id}
        defaultSort={{ id: "date", desc: true }}
        searchPlaceholder="Search invoices"
        defaultPageSize={5}
        pageSizes={[5, 10, 25]}
        minWidth={560}
        empty={{ title: "No invoices yet", description: "Your first invoice appears after the first charge." }}
      />
    </DashboardPanel>
  )
}

export { BillingEmailPanel, InvoicesPanel, PaymentMethodPanel }
