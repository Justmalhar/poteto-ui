import type { EmailMessage } from "@/components/generative/email-draft"

/** Sample compose tool outputs shared by the email draft demos. */
export const northwind = { name: "Northwind", domain: "northwind.co" }

export const launchUpdate: EmailMessage = {
  to: [
    { name: "Priya Shah", address: "priya@northwind.co" },
    { name: "Ola Nwosu", address: "ola@brightline.io" },
  ],
  subject: "Billing launch moves to Thursday, 7 January",
  body: `Hi Priya and Ola,

We are moving the billing launch from Tuesday to Thursday, 7 January. The refund flow failed two of its twelve checks last night, and we want both fixed before customers see it.

Ola, your import can still start on Wednesday. Nothing changes on your side.

I will confirm on Wednesday by noon.

Maya`,
  attachments: [{ name: "launch-checklist.pdf", size: "84 KB" }],
}

export const launchUpdateShort = `Hi Priya and Ola,

The billing launch moves to Thursday, 7 January. Two refund checks failed last night, and we are fixing them first.

Ola, your import can still start on Wednesday.

I will confirm on Wednesday by noon.

Maya`

export const quoteFollowUp: EmailMessage = {
  to: [{ name: "Jonas Weber", address: "jonas@keller-weber.de" }],
  cc: [{ name: "Priya Shah", address: "priya@northwind.co" }],
  subject: "Your quote for 40 seats",
  body: `Hi Jonas,

Thanks for your time on Monday. The quote for 40 seats is attached, and it holds until [end date].

Shall we talk it through on Friday?

Maya`,
}
