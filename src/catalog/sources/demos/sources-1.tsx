import { Sources } from "@/components/ai/sources"

const SOURCES = [
  { url: "https://developer.mozilla.org/en-US/docs/Web/API/View_Transition_API", title: "View Transition API" },
  { url: "https://web.dev/articles/view-transitions", title: "Smooth transitions with the View Transition API" },
  { url: "https://caniuse.com/view-transitions", title: "View Transitions API (single document)" },
  { url: "https://github.com/w3c/csswg-drafts/issues/8960", title: "[css-view-transitions-2] Cross-document transitions" },
  { url: "https://nextjs.org/docs/app/api-reference/config/next-config-js/viewTransition", title: "viewTransition config option" },
  { url: "https://react.dev/reference/react/ViewTransition", title: "<ViewTransition> reference" },
]

export default function SourcesCollapsed() {
  return (
    <div className="flex w-full max-w-lg flex-col gap-3 rounded-xl bg-card p-5">
      <p className="text-prose font-normal text-foreground">
        Same-document view transitions work in every major browser now. Cross-document transitions are in Chrome and Safari, and React exposes both through its ViewTransition component.
      </p>
      <Sources sources={SOURCES} />
    </div>
  )
}
