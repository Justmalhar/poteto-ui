"use client"

import { SignIn } from "@/components/templates/sign-in"

export default function SignInSignUpPhone() {
  return (
    <div className="h-[720px] w-full max-w-[1000px] overflow-hidden rounded-lg bg-background shadow-ring">
      <div className="mx-auto h-full w-full max-w-[375px] shadow-ring">
        <SignIn defaultMode="sign-up" />
      </div>
    </div>
  )
}
