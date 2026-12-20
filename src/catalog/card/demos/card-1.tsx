import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"

export default function CardDefault() {
  return (
    <Card className="w-full max-w-sm">
      <CardHeader>
        <CardTitle>Custom instructions</CardTitle>
        <CardDescription>Applied to every new chat.</CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-prose text-foreground">Answer in British English. Prefer short paragraphs and show code before explanation.</p>
      </CardContent>
      <CardFooter className="justify-end">
        <Button variant="ghost" size="sm">Cancel</Button>
        <Button size="sm">Save</Button>
      </CardFooter>
    </Card>
  )
}
