import { WebPreview } from "@/components/ai/web-preview"
import { teaShop } from "@/catalog/web-preview/tea-shop"

export default function WebPreviewPhone() {
  return (
    <WebPreview
      className="max-w-[340px]"
      srcDoc={teaShop({ fixed: true })}
      address="moss-and-kettle.preview.example"
      status="live"
      defaultDevice="phone"
      height={480}
      logs={[{ level: "warn", text: "Image tin-2.png is 2.4 MB. Smaller files load faster." }]}
    />
  )
}
