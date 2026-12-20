"use client"

import { GenerationCard } from "@/components/ai/generation-card"

// A drawn stand-in for a generated image, so the demo fetches nothing.
const DUSK = `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 270 330" preserveAspectRatio="xMidYMid slice">
<defs><linearGradient id="s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b2d6e"/><stop offset=".55" stop-color="#d77bf2"/><stop offset="1" stop-color="#ffbe1a"/></linearGradient></defs>
<rect width="270" height="330" fill="url(#s)"/><circle cx="182" cy="196" r="38" fill="#fff4d6"/>
<path d="M0 238 70 200l60 26 58-34 82 44v94H0Z" fill="#5a3a7a"/><path d="M0 270l80-26 70 20 60-16 60 22v60H0Z" fill="#3a2556"/>
<path d="M0 300l90-12 90 10 90-8v40H0Z" fill="#1f1433"/></svg>`)}`

export default function GenerationCardRun() {
  return <GenerationCard src={DUSK} alt="Violet hills under a low sun at dusk" />
}
