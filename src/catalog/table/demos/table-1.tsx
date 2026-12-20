import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"

const chats = [
  { title: "Debug the webhook retry loop", project: "Payments", updated: "Today" },
  { title: "Draft the v2 launch email", project: "Marketing", updated: "Yesterday" },
  { title: "Explain vector index tradeoffs", project: "Search", updated: "Mon" },
]

export default function TableDefault() {
  return (
    <Table className="max-w-lg">
      <TableHeader>
        <TableRow>
          <TableHead>Chat</TableHead>
          <TableHead>Project</TableHead>
          <TableHead>Updated</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {chats.map((chat) => (
          <TableRow key={chat.title}>
            <TableCell className="font-medium">{chat.title}</TableCell>
            <TableCell className="text-muted-foreground">{chat.project}</TableCell>
            <TableCell className="text-muted-foreground">{chat.updated}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
