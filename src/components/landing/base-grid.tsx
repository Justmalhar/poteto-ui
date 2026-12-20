"use client"

import type { ReactNode } from "react"
import Link from "next/link"
import { ArrowUpIcon, SparklesIcon } from "lucide-react"
import { Avatar, AvatarFallback, AvatarGroup, AvatarGroupCount } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp"
import { Kbd, KbdGroup } from "@/components/ui/kbd"
import { Label } from "@/components/ui/label"
import { Progress, ProgressLabel, ProgressValue } from "@/components/ui/progress"
import { Slider } from "@/components/ui/slider"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { cn } from "@/lib/utils"

// One white slab per primitive, flat on the stage, its name linking to the docs page.
function Cell({ slug, name, children, className }: { slug: string; name: string; children: ReactNode; className?: string }) {
  return (
    <div className={cn("flex min-h-[168px] min-w-0 flex-col rounded-lg bg-card p-5", className)}>
      <div className="flex flex-1 items-center justify-center">{children}</div>
      <Link href={`/components/${slug}`} className="focus-ring mt-4 w-fit rounded-xs text-caption font-medium text-muted-foreground transition-colors duration-[160ms] hover:text-foreground">
        {name}
      </Link>
    </div>
  )
}

export function BaseGrid() {
  return (
    <div className="grid w-full grid-cols-1 gap-3 @xl:grid-cols-2 @4xl:grid-cols-3">
      <Cell slug="button" name="Button">
        <div className="flex flex-wrap items-center justify-center gap-2">
          <Button>
            <SparklesIcon data-icon="inline-start" />
            Generate
          </Button>
          <Button variant="secondary">Regenerate</Button>
          <Button size="icon" aria-label="Send">
            <ArrowUpIcon />
          </Button>
        </div>
      </Cell>
      <Cell slug="switch" name="Switch and Checkbox">
        <div className="flex w-full max-w-[240px] flex-col gap-4">
          <div className="flex items-center justify-between gap-3">
            <Label htmlFor="landing-stream">Stream replies</Label>
            <Switch id="landing-stream" defaultChecked />
          </div>
          <Label>
            <Checkbox defaultChecked />
            Search the web first
          </Label>
        </div>
      </Cell>
      <Cell slug="tabs" name="Tabs">
        <Tabs defaultValue="agent">
          <TabsList aria-label="Mode">
            <TabsTrigger value="ask">Ask</TabsTrigger>
            <TabsTrigger value="agent">Agent</TabsTrigger>
            <TabsTrigger value="plan">Plan</TabsTrigger>
          </TabsList>
        </Tabs>
      </Cell>
      <Cell slug="slider" name="Slider">
        <div className="flex w-full max-w-[240px] flex-col gap-3">
          <span className="text-caption font-medium text-muted-foreground">Temperature</span>
          <Slider defaultValue={[64]} aria-label="Temperature" />
        </div>
      </Cell>
      <Cell slug="badge" name="Badge">
        <div className="flex flex-wrap items-center justify-center gap-1.5">
          <Badge variant="ok">Online</Badge>
          <Badge variant="warn">Rate limited</Badge>
          <Badge variant="wash">Draft</Badge>
          <Badge>New</Badge>
        </div>
      </Cell>
      <Cell slug="input-otp" name="Input OTP">
        <InputOTP maxLength={6} aria-label="Verification code" defaultValue="4821">
          <InputOTPGroup>
            {[0, 1, 2, 3, 4, 5].map((index) => (
              <InputOTPSlot key={index} index={index} />
            ))}
          </InputOTPGroup>
        </InputOTP>
      </Cell>
      <Cell slug="progress" name="Progress" className="hidden @xl:flex">
        <Progress value={72} className="w-full max-w-[240px]">
          <ProgressLabel>Context used</ProgressLabel>
          <ProgressValue />
        </Progress>
      </Cell>
      <Cell slug="avatar" name="Avatar" className="hidden @xl:flex">
        <AvatarGroup>
          {["AK", "JL", "SN", "PR"].map((initials) => (
            <Avatar key={initials} size="lg">
              <AvatarFallback>{initials}</AvatarFallback>
            </Avatar>
          ))}
          <AvatarGroupCount>+3</AvatarGroupCount>
        </AvatarGroup>
      </Cell>
      <Cell slug="kbd" name="Kbd" className="hidden @4xl:flex">
        <div className="flex flex-col items-center gap-3 text-ui text-muted-foreground">
          <span className="flex items-center gap-2">
            Search <KbdGroup><Kbd>⌘</Kbd><Kbd>K</Kbd></KbdGroup>
          </span>
          <span className="flex items-center gap-2">
            Send <Kbd>Enter</Kbd>
          </span>
        </div>
      </Cell>
    </div>
  )
}
