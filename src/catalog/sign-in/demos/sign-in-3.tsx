"use client"

import { SignIn } from "@/components/templates/sign-in"

export default function SignInVerify() {
  return (
    <div className="h-[640px] w-full max-w-[1000px] overflow-hidden rounded-lg bg-background shadow-ring">
      <SignIn defaultStep="verify" defaultEmail="ada@northwind.dev" />
    </div>
  )
}
