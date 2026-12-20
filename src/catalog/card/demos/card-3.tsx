import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"

export default function CardStroke() {
  return (
    <div className="flex w-full flex-wrap justify-center gap-3 rounded-xl bg-stage p-4">
      <Card stroke={false} size="sm" className="w-48">
        <CardHeader>
          <CardTitle>Flat</CardTitle>
          <CardDescription>No ring, sits on the stage</CardDescription>
        </CardHeader>
      </Card>
      <Card size="sm" className="w-48">
        <CardHeader>
          <CardTitle>Ringed</CardTitle>
          <CardDescription>Hairline ring for white pages</CardDescription>
        </CardHeader>
      </Card>
    </div>
  )
}
