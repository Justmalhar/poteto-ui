"use client"

import type * as React from "react"
import { Dialog } from "@base-ui/react/dialog"
import { useIsPresent } from "motion/react"

function TemplateDialogPopup(props: Dialog.Popup.Props & { ref?: React.Ref<HTMLDivElement> }) {
  const present = useIsPresent()
  // Keep the popup visible for Motion's exit while removing it from the focus order.
  return <Dialog.Popup {...props} hidden={false} inert={!present} />
}

export { TemplateDialogPopup }
