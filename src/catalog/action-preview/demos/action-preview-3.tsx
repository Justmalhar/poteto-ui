"use client"

import * as React from "react"
import { ActionPreview, type ActionPreviewState } from "@/components/ai/action-preview"

const NO_PREVIEW: ActionPreviewState = { type: "unavailable", reason: "The shipping partner has no test mode, so the result is not known in advance." }

export default function ActionPreviewUnavailable() {
  const [state, setState] = React.useState<ActionPreviewState>(NO_PREVIEW)
  const [tries, setTries] = React.useState(0)
  const [method, setMethod] = React.useState("Hold at depot")
  return (
    <ActionPreview
      className="max-w-[460px]"
      title="Stop parcel HG-2207"
      state={state}
      arguments={[
        { id: "parcel", label: "Parcel", value: "HG-2207, to Leeds", readOnly: true },
        { id: "method", label: "Then", value: method, options: ["Hold at depot", "Return to sender"] },
      ]}
      onPreview={(values) => {
        setMethod(values.method)
        setState({ type: "loading" })
        setTimeout(() => setState(NO_PREVIEW), 900)
      }}
      onApprove={() => {
        setTries(tries + 1)
        setState({ type: "running" })
        setTimeout(
          () =>
            setState(
              tries === 0
                ? { type: "failed", reason: "The parcel left for delivery two minutes ago. Nothing was changed." }
                : { type: "done", title: "Parcel stopped", detail: "The depot confirmed it at 4:12 PM." }
            ),
          1400
        )
      }}
      onDeny={() => setState({ type: "denied" })}
    />
  )
}
