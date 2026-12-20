import { LinkPreview } from "@/components/ai/link-preview"

export default function LinkPreviewWithImage() {
  return (
    <div className="flex w-full max-w-lg flex-col gap-3 rounded-xl bg-card p-5">
      <p className="text-prose font-normal text-foreground">
        The Base UI handbook has a full walkthrough of composing popovers with your own trigger:
      </p>
      <LinkPreview
        url="https://base-ui.com/react/handbook/composition"
        title="Composition"
        description="Every Base UI part takes a render prop, so you can swap the element it renders or merge it with your own component without losing behavior or accessibility."
        image="linear-gradient(135deg, var(--chart-1), var(--chart-2))"
      />
    </div>
  )
}
