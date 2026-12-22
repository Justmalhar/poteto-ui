import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp"

const CELLS = [0, 1, 2, 3, 4, 5]

export default function InputOtpStates() {
  return (
    <div className="flex max-w-full flex-col gap-5 rounded-lg bg-card p-5">
      <InputOTP maxLength={6} disabled defaultValue="190245" aria-label="Expired code">
        <InputOTPGroup>
          {CELLS.map((index) => (
            <InputOTPSlot key={index} index={index} />
          ))}
        </InputOTPGroup>
      </InputOTP>
      <div className="flex flex-col gap-2">
        <InputOTP maxLength={6} defaultValue="731904" aria-label="Verification code" aria-describedby="input-otp-3-error">
          <InputOTPGroup>
            {CELLS.map((index) => (
              <InputOTPSlot key={index} index={index} aria-invalid />
            ))}
          </InputOTPGroup>
        </InputOTP>
        <p id="input-otp-3-error" className="text-caption text-destructive-ink">That code did not match. Try again.</p>
      </div>
    </div>
  )
}
