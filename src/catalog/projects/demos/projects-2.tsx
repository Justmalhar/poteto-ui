"use client"

import { Projects } from "@/components/templates/projects"

export default function ProjectsDetail() {
  return (
    <div className="h-[720px] w-full max-w-[1000px] overflow-hidden rounded-lg bg-background shadow-ring">
      <Projects defaultProjectId="p1" />
    </div>
  )
}
