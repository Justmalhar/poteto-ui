import * as React from "react"
import { DownloadIcon, TriangleIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

const INVOICES = [
  { id: "INV-2048", date: "2 Dec 2026", amount: "$184.00", status: "Paid" },
  { id: "INV-1991", date: "2 Nov 2026", amount: "$184.00", status: "Paid" },
  { id: "INV-1937", date: "2 Oct 2026", amount: "$171.00", status: "Paid" },
  { id: "INV-1880", date: "2 Sep 2026", amount: "$171.00", status: "Refunded" },
  { id: "INV-1822", date: "2 Aug 2026", amount: "$158.00", status: "Paid" },
]

function invoiceHref(invoice: (typeof INVOICES)[number]) {
  const text = [`Northwind invoice ${invoice.id}`, invoice.date, invoice.amount, invoice.status].join("\n")
  return `data:text/plain;charset=utf-8,${encodeURIComponent(text)}`
}

/** A quiet billing page for the support widget to sit on. */
function AssistantModalHost({ className, ...props }: React.ComponentProps<"div">) {
  const invoicesHeading = React.useId()
  return (
    <div className={cn("flex h-full min-h-0 w-full flex-col bg-stage", className)} {...props}>
      <header className="flex h-12 shrink-0 items-center gap-4 px-4">
        <span className="flex items-center gap-2 text-label font-medium text-foreground">
          <TriangleIcon aria-hidden className="size-4 fill-current" />
          Northwind
        </span>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-28 @md:px-8">
        <div className="mx-auto flex max-w-[880px] flex-col gap-4 pt-4 @md:pt-8">
          <div className="flex flex-col gap-1">
            <h1 className="font-display text-heading font-semibold tracking-tight text-foreground @lg:text-figure">Billing</h1>
            <p className="text-ui text-pretty text-muted-foreground">Plan, payment method and invoices for the Northwind workspace.</p>
          </div>
          <div className="grid gap-3 @2xl:grid-cols-3">
            {[
              { label: "Plan", value: "Team", note: "12 of 15 seats" },
              { label: "Next invoice", value: "$184.00", note: "Due 2 Jan 2027" },
              { label: "Payment method", value: "Visa 4242", note: "Expires 08/28" },
            ].map((card) => (
              <div key={card.label} className="flex flex-col gap-1 rounded-lg bg-card p-4">
                <span className="text-caption text-muted-foreground">{card.label}</span>
                <span className="text-title font-medium text-foreground">{card.value}</span>
                <span className="text-caption text-muted-foreground">{card.note}</span>
              </div>
            ))}
          </div>
          <section aria-labelledby={invoicesHeading} className="rounded-lg bg-card px-1 py-2">
            <h2 id={invoicesHeading} className="px-3 pt-2 pb-1 text-label font-medium text-foreground">
              Invoices
            </h2>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Invoice</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead numeric>Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>
                    <span className="sr-only">Download</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {INVOICES.map((invoice) => (
                  <TableRow key={invoice.id}>
                    <TableCell className="font-mono text-caption">{invoice.id}</TableCell>
                    <TableCell className="whitespace-nowrap text-muted-foreground">{invoice.date}</TableCell>
                    <TableCell numeric>{invoice.amount}</TableCell>
                    <TableCell>
                      <Badge variant={invoice.status === "Paid" ? "ok" : "wash"}>{invoice.status}</Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        nativeButton={false}
                        render={<a href={invoiceHref(invoice)} download={`${invoice.id}.txt`} />}
                        aria-label={`Download ${invoice.id}`}
                        className="text-ink-3 hover:text-foreground"
                      >
                        <DownloadIcon aria-hidden />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </section>
        </div>
      </div>
    </div>
  )
}

export { AssistantModalHost }
