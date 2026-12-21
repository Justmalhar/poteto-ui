import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel"

const chips = [
  "Summarize this thread",
  "Make it shorter",
  "Add a table",
  "Translate to Spanish",
  "Find sources",
  "Explain step by step",
]

export default function CarouselMultiple() {
  return (
    <div className="w-full max-w-md px-12">
      <Carousel aria-label="Follow-up prompts" opts={{ align: "start", dragFree: true }}>
        <CarouselContent className="-ml-1.5">
          {chips.map((chip) => (
            <CarouselItem key={chip} className="basis-auto pl-1.5">
              <button className="press flex h-8 items-center rounded-full bg-wash px-3 text-ui font-medium whitespace-nowrap outline-none hover:bg-wash-firm focus-visible:shadow-focus">
                {chip}
              </button>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
      </Carousel>
    </div>
  )
}
