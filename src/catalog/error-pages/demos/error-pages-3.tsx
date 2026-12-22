"use client"

import { ErrorPage } from "@/components/templates/error-pages"

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))

export default function ErrorPagesPrivateChat() {
  return (
    <div className="mx-auto h-[720px] w-full max-w-[390px] overflow-hidden rounded-lg bg-background shadow-ring">
      <ErrorPage
        kind="private-chat"
        tried="fennel.example/c/8fK2wq"
        accounts={[
          { id: "home", email: "noor.haddad@post.example", current: true },
          { id: "work", email: "noor@cafelinde.example" },
        ]}
        onSwitchAccount={async () => {
          await wait(900)
          throw new Error("noor@cafelinde.example was not invited either. Ask for access instead.")
        }}
        actions={[{ id: "ask", label: "Ask for access", onAction: () => wait(700), done: "Asked. You get an email when they answer." }]}
      />
    </div>
  )
}
