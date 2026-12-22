import { SecretField, type SecretStatus } from "@/components/ui/secret-field"

const STATES: { status: SecretStatus; name: string; message?: string }[] = [
  { status: "checking", name: "Marlow" },
  { status: "valid", name: "Fjord", message: "Works, 212 of 500 euros used this month" },
  { status: "expiring", name: "Atlas", message: "Expires on 30 June" },
  { status: "invalid", name: "Kestrel" },
  { status: "revoked", name: "Harbor", message: "Revoked by Tomas Reis on 2 June" },
]

export default function SecretFieldStates() {
  return (
    <div className="flex w-full max-w-[360px] flex-col gap-5">
      {STATES.map(({ name, ...state }) => (
        <div key={name} className="flex flex-col gap-2">
          <span className="text-ui font-medium">{name}</span>
          <SecretField aria-label={`${name} key`} defaultValue="sk-3Hc8Qw1Zr6Yt" {...state} />
        </div>
      ))}
    </div>
  )
}
