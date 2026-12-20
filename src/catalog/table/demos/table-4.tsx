import { Table, TableBody, TableCaption, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

const rows = [
  { name: "Postgres", setup: "Docker or managed", concurrency: "Many", size: "Unbounded" },
  { name: "SQLite", setup: "A single file", concurrency: "One", size: "281 TB" },
  { name: "DuckDB", setup: "A single file", concurrency: "One", size: "Disk bound" },
]

export default function TableInReply() {
  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      <p className="text-prose text-foreground">For a local first app, SQLite is the simplest fit. Here is how the three compare:</p>
      <div className="rounded-lg bg-card px-2 pt-1 pb-3 shadow-ring">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Database</TableHead>
              <TableHead>Setup</TableHead>
              <TableHead>Writers</TableHead>
              <TableHead numeric>Max size</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((row) => (
              <TableRow key={row.name}>
                <TableCell className="font-medium">{row.name}</TableCell>
                <TableCell className="whitespace-normal">{row.setup}</TableCell>
                <TableCell className="whitespace-normal">{row.concurrency}</TableCell>
                <TableCell numeric>{row.size}</TableCell>
              </TableRow>
            ))}
          </TableBody>
          <TableCaption>Source: official docs, December 2026</TableCaption>
        </Table>
      </div>
    </div>
  )
}
