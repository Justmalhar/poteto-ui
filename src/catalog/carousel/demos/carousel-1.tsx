import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel"

const starters = [
  { title: "Plan a trip", prompt: "Three days in Kyoto in April, on a budget" },
  { title: "Write code", prompt: "A Python script that renames photos by date" },
  { title: "Learn something", prompt: "Explain how vaccines train the immune system" },
  { title: "Draft a message", prompt: "Ask my landlord to fix the heating, politely" },
]

export default function CarouselDefault() {
  // The arrows sit outside the carousel, so the padding keeps them in bounds.
  return (
    <div className="w-full max-w-sm px-12">
      <Carousel aria-label="Conversation starters">
        <CarouselContent>
          {starters.map((s) => (
            <CarouselItem key={s.title}>
              <div className="flex h-36 flex-col justify-between rounded-lg bg-card p-4 shadow-ring-inset">
                <span className="text-caption text-muted-foreground">{s.title}</span>
                <span className="text-title font-medium">{s.prompt}</span>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
      </Carousel>
    </div>
  )
}
