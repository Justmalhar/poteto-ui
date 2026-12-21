import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from "@/components/ui/carousel"

const steps = [
  "Searched 12 sources on heat pump efficiency",
  "Compared running costs against gas boilers",
  "Checked installer grants in your region",
  "Drafted a recommendation with payback period",
]

export default function CarouselVertical() {
  return (
    <Carousel aria-label="Research steps" orientation="vertical" opts={{ align: "start" }} className="my-12 w-full max-w-xs">
      <CarouselContent className="h-40">
        {steps.map((step, i) => (
          <CarouselItem key={step} className="basis-1/2">
            <div className="flex h-full items-center gap-3 rounded-lg bg-card px-4 shadow-ring-inset">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-wash text-meta font-medium tabular-nums">
                {i + 1}
              </span>
              <span className="text-ui font-medium">{step}</span>
            </div>
          </CarouselItem>
        ))}
      </CarouselContent>
      <CarouselPrevious />
      <CarouselNext />
    </Carousel>
  )
}
