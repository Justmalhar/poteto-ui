type ErrorKind = "not-found" | "crashed" | "offline" | "no-access" | "maintenance" | "deleted-chat" | "private-chat"

/** Words that hold for any product. Pass title and description to say what you know about this one. */
const ERROR_COPY: Record<ErrorKind, { status?: number; title: string; description: string }> = {
  "not-found": { status: 404, title: "There is no page here", description: "The address may have a typo, or the page has moved." },
  crashed: { status: 500, title: "This one is our fault", description: "Something broke before the page could open. Your chats are safe, and we already have the report." },
  offline: { title: "You are offline", description: "Your message is saved on this device. It sends by itself when you are back." },
  "no-access": { status: 403, title: "Your role cannot open this", description: "The page works, but only for people with another role in this workspace." },
  maintenance: { status: 503, title: "Closed for a short while", description: "We are doing planned work. Nothing you wrote is affected." },
  "deleted-chat": { status: 410, title: "This chat was deleted", description: "The person who owned it removed it, so the link no longer opens anything." },
  // Says nothing about the chat itself: its title would tell a stranger what it is about.
  "private-chat": { status: 403, title: "This chat is private", description: "Only people who were invited can read it. You may have been invited with another account." },
}

export { ERROR_COPY }
export type { ErrorKind }
