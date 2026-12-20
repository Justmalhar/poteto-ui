import { InlineCitation } from "@/components/ai/inline-citation"

export default function InlineCitationProse() {
  return (
    <div className="w-full max-w-lg rounded-xl bg-card p-5">
      <p className="text-prose font-normal text-foreground">
        Next.js 16 makes Turbopack the default bundler for both dev and build
        <InlineCitation
          index={1}
          source={{
            url: "https://nextjs.org/blog/next-16",
            title: "Next.js 16",
            description: "Turbopack is now stable and the default bundler, with Cache Components and a new caching model.",
          }}
        />
        , and partial prerendering ships behind the cacheComponents flag
        <InlineCitation index={2} source={{ url: "https://nextjs.org/docs/app/api-reference/config/next-config-js/cacheComponents", title: "cacheComponents config option" }} />
        . Teams report cold builds two to five times faster after the switch
        <InlineCitation index={3} source={{ url: "https://vercel.com/blog/turbopack-builds", title: "Turbopack builds in production" }} />
        .
      </p>
    </div>
  )
}
