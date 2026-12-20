import { AppleIcon, CodeXmlIcon, GlobeIcon, type LucideIcon } from "lucide-react"

type SignInMode = "sign-in" | "sign-up"
type SignInStep = "form" | "verify" | "magic" | "done"

type SsoProvider = { id: string; label: string; icon: LucideIcon }

type SignInQuote = { text: string; name: string; role: string; initials: string }

const SSO_PROVIDERS: SsoProvider[] = [
  { id: "google", label: "Google", icon: GlobeIcon },
  { id: "github", label: "GitHub", icon: CodeXmlIcon },
  { id: "apple", label: "Apple", icon: AppleIcon },
]

const QUOTE: SignInQuote = {
  text: "Our analysts ask in plain words, it reads every filing we own, and each answer shows its sources. We stopped writing first drafts by hand.",
  name: "Maya Lindqvist",
  role: "Head of Research, Fjord Capital",
  initials: "ML",
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const MIN_PASSWORD = 8
const RESEND_SECONDS = 30
const AUTH_MS = 900

/** 0 to 3: long enough, has a digit, has a symbol or a capital. */
function passwordScore(value: string) {
  if (!value) return 0
  return [value.length >= MIN_PASSWORD, /\d/.test(value), /[^a-z0-9]/.test(value)].filter(Boolean).length
}

export { AUTH_MS, EMAIL_RE, MIN_PASSWORD, QUOTE, RESEND_SECONDS, SSO_PROVIDERS, passwordScore }
export type { SignInMode, SignInQuote, SignInStep, SsoProvider }
