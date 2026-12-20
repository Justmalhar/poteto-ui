import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export default function CardSizes() {
  return (
    <div className="flex w-full flex-wrap items-start justify-center gap-3">
      {(["default", "sm"] as const).map((size) => (
        <Card key={size} size={size} className="w-56">
          <CardHeader>
            <CardTitle>Memory</CardTitle>
            <CardDescription>{size === "default" ? "Default, 20px padding" : "Small, 16px padding"}</CardDescription>
          </CardHeader>
          <CardContent className="text-ui text-muted-foreground">Remembers 14 facts across chats.</CardContent>
        </Card>
      ))}
    </div>
  )
}
