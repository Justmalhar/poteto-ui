"use client"

import * as React from "react"
import { FileTextIcon, FolderIcon, LayoutGridIcon, ListIcon, MessageSquareIcon, PlusIcon, SearchIcon, SearchXIcon, StarIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { InputGroup, InputGroupAddon, InputGroupInput } from "@/components/ui/input-group"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import type { Project } from "@/components/templates/projects-data"

type ProjectsView = "grid" | "list"

function StarButton({ project, onToggle, className }: { project: Project; onToggle: () => void; className?: string }) {
  return (
    <Button
      variant="ghost"
      size="icon-sm"
      aria-pressed={!!project.starred}
      aria-label={project.starred ? `Unstar ${project.name}` : `Star ${project.name}`}
      onClick={onToggle}
      className={cn("relative z-10 text-ink-3 hover:text-foreground", project.starred && "text-warn hover:text-warn", className)}
    >
      <StarIcon aria-hidden className={cn(project.starred && "fill-current")} />
    </Button>
  )
}

function Counts({ project }: { project: Project }) {
  return (
    <span className="flex items-center gap-3 text-caption text-muted-foreground">
      <span className="flex items-center gap-1" title="Chats">
        <MessageSquareIcon aria-hidden className="size-3.5" />
        <span className="sr-only">Chats:</span>
        {project.chats.length}
      </span>
      <span className="flex items-center gap-1" title="Files">
        <FileTextIcon aria-hidden className="size-3.5" />
        <span className="sr-only">Files:</span>
        {project.files.length}
      </span>
    </span>
  )
}

function ProjectCard({ project, onOpen, onStar }: { project: Project; onOpen: () => void; onStar: () => void }) {
  return (
    <li className="group/card relative flex min-w-0 flex-col gap-3 rounded-lg bg-card p-4 transition-[background-color,scale] duration-[160ms] ease-out-soft has-[button[data-open]:active]:scale-[0.97] has-[button[data-open]:hover]:bg-wash-faint motion-reduce:transition-none">
      <div className="flex items-start justify-between gap-2">
        <span className="grid size-9 place-items-center rounded-full bg-wash text-ink-3">
          <FolderIcon aria-hidden className="size-4" />
        </span>
        <StarButton project={project} onToggle={onStar} className="-mt-0.5 -mr-1.5" />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <h3 className="truncate text-title font-medium text-foreground">
          <button type="button" data-open onClick={onOpen} className="focus-ring rounded-xs text-left outline-none after:absolute after:inset-0 after:rounded-lg">
            {project.name}
          </button>
        </h3>
        <p className="line-clamp-2 text-ui text-muted-foreground">{project.description}</p>
      </div>
      <div className="flex items-center justify-between gap-2 pt-1">
        <span className="truncate text-caption text-muted-foreground">{project.updated}</span>
        <Counts project={project} />
      </div>
    </li>
  )
}

function ProjectRow({ project, onOpen, onStar }: { project: Project; onOpen: () => void; onStar: () => void }) {
  return (
    <li className="relative flex min-w-0 items-center gap-3 px-3 py-3 transition-colors duration-[160ms] has-[button[data-open]:hover]:bg-wash-faint @md:px-4">
      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-wash text-ink-3">
        <FolderIcon aria-hidden className="size-4" />
      </span>
      <div className="flex min-w-0 flex-1 flex-col">
        <button type="button" data-open onClick={onOpen} className="focus-ring truncate rounded-xs text-left text-label font-medium text-foreground outline-none after:absolute after:inset-0">
          {project.name}
        </button>
        <span className="truncate text-caption text-muted-foreground">{project.description}</span>
      </div>
      <span className="hidden shrink-0 @xl:block">
        <Counts project={project} />
      </span>
      <span className="hidden w-32 shrink-0 truncate text-right text-caption text-muted-foreground @2xl:block">{project.updated}</span>
      <StarButton project={project} onToggle={onStar} />
    </li>
  )
}

type ProjectsListProps = {
  projects: Project[]
  view: ProjectsView
  onViewChange: (view: ProjectsView) => void
  onOpen: (id: string) => void
  onStar: (id: string) => void
  onCreate: () => void
}

function ProjectsList({ projects, view, onViewChange, onOpen, onStar, onCreate }: ProjectsListProps) {
  const [query, setQuery] = React.useState("")
  const q = query.trim().toLowerCase()
  const shown = projects
    .filter((p) => !q || `${p.name} ${p.description}`.toLowerCase().includes(q))
    .sort((a, b) => Number(!!b.starred) - Number(!!a.starred))

  return (
    <div className="mx-auto flex w-full max-w-[1040px] flex-col gap-5 px-3 pt-5 pb-10 @md:px-6 @md:pt-8">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1 px-1">
          <h1 className="font-display text-heading font-semibold tracking-tight text-foreground @lg:text-figure">Projects</h1>
          <p className="text-ui text-muted-foreground">Chats, files and instructions that belong together.</p>
        </div>
        <Button onClick={onCreate}>
          <PlusIcon aria-hidden data-icon="inline-start" />
          New project
        </Button>
      </header>

      <div className="flex items-center gap-2">
        <InputGroup className="min-w-0 flex-1 bg-card @lg:max-w-80">
          <InputGroupAddon>
            <SearchIcon aria-hidden />
          </InputGroupAddon>
          <InputGroupInput type="search" aria-label="Search projects" placeholder="Search projects" value={query} onChange={(e) => setQuery(e.target.value)} />
        </InputGroup>
        <span className="ml-auto hidden text-caption text-muted-foreground @md:block" aria-live="polite">
          {shown.length} {shown.length === 1 ? "project" : "projects"}
        </span>
        <ToggleGroup value={[view]} onValueChange={(v: string[]) => v[0] && onViewChange(v[0] as ProjectsView)} aria-label="Layout" className="data-[variant=default]:bg-wash-on">
          <ToggleGroupItem value="grid" aria-label="Grid">
            <LayoutGridIcon aria-hidden />
          </ToggleGroupItem>
          <ToggleGroupItem value="list" aria-label="List">
            <ListIcon aria-hidden />
          </ToggleGroupItem>
        </ToggleGroup>
      </div>

      {shown.length === 0 ? (
        <Empty className="rounded-lg bg-card">
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <SearchXIcon />
            </EmptyMedia>
            <EmptyTitle>No projects match</EmptyTitle>
            <EmptyDescription>Nothing is called &ldquo;{query.trim()}&rdquo;. Try another word or start a new project.</EmptyDescription>
          </EmptyHeader>
          <Button variant="secondary" size="sm" onClick={() => setQuery("")}>
            Clear search
          </Button>
        </Empty>
      ) : view === "grid" ? (
        <ul key="grid" aria-label="Projects" className="grid grid-cols-1 gap-3 animate-in fade-in-0 duration-[220ms] motion-reduce:animate-none @lg:grid-cols-2 @3xl:grid-cols-3">
          {shown.map((p) => (
            <ProjectCard key={p.id} project={p} onOpen={() => onOpen(p.id)} onStar={() => onStar(p.id)} />
          ))}
        </ul>
      ) : (
        <ul key="list" aria-label="Projects" className="flex flex-col divide-y divide-border overflow-hidden rounded-lg bg-card animate-in fade-in-0 duration-[220ms] motion-reduce:animate-none">
          {shown.map((p) => (
            <ProjectRow key={p.id} project={p} onOpen={() => onOpen(p.id)} onStar={() => onStar(p.id)} />
          ))}
        </ul>
      )}
    </div>
  )
}

export { ProjectsList, StarButton }
export type { ProjectsView }
