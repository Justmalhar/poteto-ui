import type { AnnotationCriterion, AnnotationItem } from "@/components/dashboard/annotation-queue"

export const RUBRIC: AnnotationCriterion[] = [
  { id: "right", label: "Correct", hint: "Is it true?", levels: ["Wrong", "Mostly wrong", "Partly right", "Right, small slip", "Fully right"] },
  { id: "useful", label: "Useful", hint: "Can they act on it?", levels: ["No help", "A little", "Some help", "Helpful", "Solves it"] },
  { id: "tone", label: "Tone", hint: "Would you send it?", levels: ["Rude", "Cold", "Fine", "Friendly", "Just right"] },
]

export const ANSWERS: AnnotationItem[] = [
  {
    id: "a1",
    source: "Billing agent, today at 09:14",
    question: "I was charged twice for October. Can you fix it?",
    answer: "Sorry about that. I can see two charges of $48 on 3 October, one minute apart. The second was a retry after your bank answered late.\n\nI have refunded the second charge. It should reach your card in 3 to 5 working days, and your October invoice now shows one payment.",
    other: { grader: "Priya", scores: { right: 5, useful: 5, tone: 4 } },
  },
  {
    id: "a2",
    source: "Billing agent, today at 09:31",
    question: "Can I move to the yearly plan and keep my discount?",
    answer: "Yes. Your 20% partner discount carries over to the yearly plan, so you would pay $460.80 for the year instead of $576.\n\nThe change starts on your next billing date, 3 November.",
    other: { grader: "Priya", scores: { right: 2, useful: 4, tone: 4 }, note: "Partner discounts end when you move to yearly. See the pricing policy, section 4." },
  },
  {
    id: "a3",
    source: "Support agent, yesterday",
    question: "How do I export every chat from last quarter?",
    answer: "Open Settings, then Data, and choose Export. Pick 1 July to 30 September and the format you want. You get an email with a download link, usually within 10 minutes. The link works for 7 days.",
  },
  {
    id: "a4",
    source: "Support agent, yesterday",
    question: "Does the voice agent work in Portuguese?",
    answer: "It does. Set the language under Voice, then Language. European and Brazilian Portuguese are separate choices, so pick the one your callers speak.",
    other: { grader: "Marcus", scores: { right: 5, useful: 4, tone: 4 } },
  },
]
