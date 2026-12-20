import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/ui/table"

const rows = [
  { model: "Opus 5.5", input: 1284311, output: 211904, cost: 41.27 },
  { model: "Sonnet 5.5", input: 3902117, output: 640558, cost: 21.33 },
  { model: "Haiku 5.5", input: 812004, output: 99870, cost: 1.19 },
]
const fmt = new Intl.NumberFormat("en-US")
const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" })
const total = (key: "input" | "output" | "cost") => rows.reduce((sum, row) => sum + row[key], 0)

export default function TableNumeric() {
  return (
    <div className="w-full max-w-lg">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Model</TableHead>
            <TableHead numeric>Input</TableHead>
            <TableHead numeric>Output</TableHead>
            <TableHead numeric>Cost</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {rows.map((row) => (
            <TableRow key={row.model}>
              <TableCell className="font-medium">{row.model}</TableCell>
              <TableCell numeric>{fmt.format(row.input)}</TableCell>
              <TableCell numeric>{fmt.format(row.output)}</TableCell>
              <TableCell numeric>{usd.format(row.cost)}</TableCell>
            </TableRow>
          ))}
        </TableBody>
        <TableFooter>
          <TableRow>
            <TableCell>Total</TableCell>
            <TableCell numeric>{fmt.format(total("input"))}</TableCell>
            <TableCell numeric>{fmt.format(total("output"))}</TableCell>
            <TableCell numeric>{usd.format(total("cost"))}</TableCell>
          </TableRow>
        </TableFooter>
      </Table>
    </div>
  )
}
