import { Testimonials } from "@/components/sections/testimonials"
import { TESTIMONIALS } from "@/components/sections/testimonials-data"

export default function TestimonialsGrid() {
  return <Testimonials items={TESTIMONIALS.slice(0, 6)} />
}
