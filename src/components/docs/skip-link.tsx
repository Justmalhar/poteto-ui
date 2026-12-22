// The first stop for the Tab key: past the bar and the sidebar to the page itself, whose <main> has id="main".
export function SkipLink() {
  return (
    <a
      href="#main"
      className="focus-ring sr-only z-50 rounded-full bg-primary text-label font-medium text-primary-foreground focus:not-sr-only focus:fixed focus:top-2 focus:left-3 focus:flex focus:h-10 focus:items-center focus:px-4"
    >
      Skip to content
    </a>
  )
}
