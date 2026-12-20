import { Button } from "@/components/ui/button"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyTitle } from "@/components/ui/empty"

const suggestions = ["Summarize a PDF", "Write a SQL query", "Plan my week", "Explain a stack trace"]

export default function EmptyGreeting() {
  return (
    <Empty>
      <EmptyHeader className="max-w-md">
        <EmptyTitle className="font-display text-heading sm:text-figure">Good evening, Sam</EmptyTitle>
        <EmptyDescription>What should we work on?</EmptyDescription>
      </EmptyHeader>
      <EmptyContent className="max-w-md flex-row flex-wrap justify-center">
        {suggestions.map((suggestion) => (
          <Button key={suggestion} variant="secondary" size="sm">{suggestion}</Button>
        ))}
      </EmptyContent>
    </Empty>
  )
}
