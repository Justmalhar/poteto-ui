"use client"

import { Projects } from "@/components/templates/projects"

export default function ProjectsPhone() {
  return (
    <div className="h-[720px] w-full max-w-[1000px] overflow-hidden rounded-lg bg-background shadow-ring">
      <div className="mx-auto h-full w-full max-w-[375px] shadow-ring">
        <Projects defaultView="list" />
      </div>
    </div>
  )
}
