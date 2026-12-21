import { useId, type ComponentProps } from "react"
import { providerArtwork, providerNames, type Provider } from "@/components/ai/provider-artwork"

const providers = Object.keys(providerNames) as Provider[]

type ProviderIconProps = Omit<ComponentProps<"svg">, "children" | "size"> & {
  provider: Provider
  variant?: "color" | "mono"
  size?: number | string
}

function ProviderIcon({ provider, variant = "color", size = 20, ...props }: ProviderIconProps) {
  const id = useId()
  const named = props["aria-label"] || props["aria-labelledby"]
  return (
    <svg
      data-slot="provider-icon"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="currentColor"
      role={named ? "img" : undefined}
      aria-hidden={named ? undefined : true}
      {...props}
    >
      {providerArtwork(provider, variant === "mono", id)}
    </svg>
  )
}

export { ProviderIcon, providers, providerNames }
export type { Provider, ProviderIconProps }
