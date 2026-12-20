type Voice = { id: string; name: string; description: string }

const VOICES: Voice[] = [
  { id: "juniper", name: "Juniper", description: "Bright and quick" },
  { id: "ember", name: "Ember", description: "Warm, low and unhurried" },
  { id: "sol", name: "Sol", description: "Calm and even" },
  { id: "breeze", name: "Breeze", description: "Light, with a smile" },
]

type Exchange = { keywords: RegExp; user: string; reply: string }

const EXCHANGES: Exchange[] = [
  {
    keywords: /dinner|cook|chickpea|spinach|recipe|eat/i,
    user: "What's a quick dinner I can make with chickpeas and spinach?",
    reply:
      "Try a chickpea and spinach curry. Soften an onion with garlic and ginger, stir in curry paste, add the chickpeas and a can of coconut milk, and simmer for ten minutes. Wilt in two handfuls of spinach at the end. It's on the table in twenty minutes.",
  },
  {
    keywords: /coconut|milk|instead|swap|substitute/i,
    user: "I don't have coconut milk.",
    reply:
      "Use a can of chopped tomatoes instead, and stir a spoon of yogurt in right before serving. It comes out brighter and a little tangier, and still tastes creamy.",
  },
  {
    keywords: /timer|minutes|remind/i,
    user: "Set a timer for ten minutes.",
    reply: "Done. Ten minutes, starting now. I'll tell you when it's time to add the spinach.",
  },
  {
    keywords: /thanks|thank you|bye|that's all/i,
    user: "Thanks, that's all for now.",
    reply: "Enjoy dinner. Hold the button any time you need me again.",
  },
]

const FALLBACK =
  "I can help with that. Tell me what you have in the kitchen and how much time you've got, and I'll suggest something you can start right away."

const replyFor = (text: string) => EXCHANGES.find((exchange) => exchange.keywords.test(text))?.reply ?? FALLBACK

export { EXCHANGES, VOICES, replyFor }
export type { Exchange, Voice }
