import * as React from "react"
import { cn } from "@/lib/utils"

import { Button, buttonVariants } from "@/components/ui/button"
import { ChevronLeftIcon, ChevronRightIcon, MoreHorizontalIcon } from "lucide-react"

function Pagination({ className, ...props }: React.ComponentProps<"nav">) {
  return (
    <nav
      aria-label="pagination"
      data-slot="pagination"
      className={cn("@container mx-auto flex w-full justify-center", className)}
      {...props}
    />
  )
}

function PaginationContent({
  className,
  ...props
}: React.ComponentProps<"ul">) {
  return (
    <ul
      data-slot="pagination-content"
      className={cn("flex min-w-0 flex-wrap items-center justify-center gap-0.5 tabular-nums @md:gap-1", className)}
      {...props}
    />
  )
}

function PaginationItem({ ...props }: React.ComponentProps<"li">) {
  return <li data-slot="pagination-item" {...props} />
}

type PaginationLinkProps = {
  isActive?: boolean
} & Pick<React.ComponentProps<typeof Button>, "size"> &
  React.ComponentProps<"a">

function PaginationLink({
  className,
  isActive,
  size = "icon",
  href,
  onClick,
  "aria-disabled": ariaDisabled,
  ...props
}: PaginationLinkProps) {
  const disabled = ariaDisabled === true || ariaDisabled === "true"
  const variant = isActive ? "secondary" : "ghost"
  const linkClass = cn(
    size === "icon" && "text-label",
    size === "icon-sm" && "text-ui",
    isActive ? "bg-wash-on shadow-ring hover:bg-wash-on" : "text-ink-64 hover:text-foreground",
    "aria-disabled:pointer-events-none aria-disabled:opacity-50",
    className
  )
  const linkProps = {
    "aria-current": isActive ? ("page" as const) : undefined,
    "aria-disabled": ariaDisabled,
    "data-slot": "pagination-link",
    "data-active": isActive,
    ...props,
  }

  if (href !== undefined) {
    return (
      <a
        href={disabled ? undefined : href}
        role={disabled ? "link" : undefined}
        className={cn(buttonVariants({ variant, size }), linkClass)}
        onClick={disabled ? undefined : onClick}
        {...linkProps}
      />
    )
  }

  return (
    <Button
      variant={variant}
      size={size}
      className={linkClass}
      nativeButton={false}
      disabled={disabled}
      render={<a onClick={disabled ? undefined : onClick} {...linkProps} />}
    />
  )
}

function PaginationPrevious({
  className,
  text = "Previous",
  ...props
}: React.ComponentProps<typeof PaginationLink> & { text?: string }) {
  return (
    <PaginationLink
      aria-label={text || "Previous page"}
      size="default"
      className={cn("@max-md:w-9 @max-md:px-0!", className)}
      {...props}
    >
      <ChevronLeftIcon className="rtl:rotate-180" aria-hidden="true" data-icon="inline-start" />
      <span className="hidden @md:block">{text}</span>
    </PaginationLink>
  )
}

function PaginationNext({
  className,
  text = "Next",
  ...props
}: React.ComponentProps<typeof PaginationLink> & { text?: string }) {
  return (
    <PaginationLink
      aria-label={text || "Next page"}
      size="default"
      className={cn("@max-md:w-9 @max-md:px-0!", className)}
      {...props}
    >
      <span className="hidden @md:block">{text}</span>
      <ChevronRightIcon className="rtl:rotate-180" aria-hidden="true" data-icon="inline-end" />
    </PaginationLink>
  )
}

function PaginationEllipsis({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      aria-hidden
      data-slot="pagination-ellipsis"
      className={cn(
        "flex size-9 items-center justify-center text-ink-3 [&_svg:not([class*='size-'])]:size-4",
        className
      )}
      {...props}
    >
      <MoreHorizontalIcon />
    </span>
  )
}

export {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
}
