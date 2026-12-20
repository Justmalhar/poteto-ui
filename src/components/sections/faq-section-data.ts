// An answer is plain text so search can read it; a blank line starts a new paragraph.
export type FaqItem = { question: string; answer: string }

export const FAQS: FaqItem[] = [
  {
    question: "Which model answers my messages?",
    answer: "Poteto Swift answers by default because it is fast. Turn on Deep in the composer when a question needs careful reasoning, or let Poteto choose per message.",
  },
  {
    question: "Are my chats used to train models?",
    answer: "Not on Team or Enterprise, ever. On Free and Plus you can turn off Improve the model in Data controls, and new chats stop being used from that moment.",
  },
  {
    question: "Can Poteto act on my behalf?",
    answer: "Only through tools you connect, and only after you approve each call. You can allow a tool once, for the chat, or always, and revoke it at any time.\n\nEvery tool call is listed in the chat with its inputs and result.",
  },
  {
    question: "How do sources and citations work?",
    answer: "When Poteto searches the web or your files, each claim links to the passage it came from. Hover a citation to read the quote without leaving the chat.",
  },
  {
    question: "What happens when I reach my message limit?",
    answer: "Free plans switch to a lighter model until the limit resets at midnight UTC. Plus and Team have no message limit, only a fair use cap on Deep reasoning.",
  },
  {
    question: "Can I bring my team's documents?",
    answer: "Yes. Connect Drive, Notion, GitHub or Confluence and Poteto reads them with each person's own permissions, so nobody sees a file they could not open already.",
  },
  {
    question: "Where is my data stored?",
    answer: "In the United States by default. Enterprise workspaces can pin chats, files and logs to the EU or Japan.",
  },
  {
    question: "How do I cancel?",
    answer: "From Settings, then Billing, at any time. You keep paid features until the end of the period and your chats stay available on the Free plan.",
  },
]
