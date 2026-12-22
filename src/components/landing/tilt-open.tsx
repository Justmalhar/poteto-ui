"use client"

import { useRef, type ReactNode } from "react"
import { motion, useScroll, useTransform } from "motion/react"

// A screen that lies back as it enters and stands up as it reaches the reader.
export function TiltOpen({ children }: { children: ReactNode }) {
  const frame = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: frame, offset: ["start end", "start 0.18"] })
  const rotateX = useTransform(scrollYProgress, [0, 1], [38, 0])
  const scale = useTransform(scrollYProgress, [0, 1], [0.86, 1])
  return (
    <div ref={frame} style={{ perspective: 1600 }}>
      <motion.div style={{ rotateX, scale, transformOrigin: "50% 0%" }} className="motion-reduce:transform-none!">
        {children}
      </motion.div>
    </div>
  )
}
