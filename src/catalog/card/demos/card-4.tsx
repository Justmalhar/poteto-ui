import { Badge } from "@/components/ui/badge"
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"

export default function CardUsage() {
  return (
    <Card className="w-full max-w-xs">
      <CardHeader>
        <CardTitle>Usage this month</CardTitle>
        <CardDescription>Resets on 1 January</CardDescription>
        <CardAction><Badge>Pro</Badge></CardAction>
      </CardHeader>
      <CardContent className="flex flex-col gap-3">
        <p className="text-figure">1.8M <span className="text-ui text-muted-foreground">of 2.5M tokens</span></p>
        <Progress value={72} aria-label="Tokens used" />
      </CardContent>
    </Card>
  )
}
