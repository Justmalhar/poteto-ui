import type { CheckoutMethod, CheckoutOrder } from "@/components/generative/checkout-card"

/** Sample shop quotes shared by the checkout card demos. */
export const coffeeOrder: CheckoutOrder = {
  id: "quote_7f21",
  seller: "Larkhill Coffee",
  items: [
    { id: "beans", name: "Huila whole beans", detail: "1 kg", quantity: 2, price: 24 },
    { id: "filters", name: "Paper filters", detail: "Pack of 100", quantity: 3, price: 6.5 },
    { id: "dripper", name: "Ceramic dripper", detail: "White, size 2", price: 32 },
  ],
  charges: [
    { label: "Delivery", amount: 0 },
    { label: "First order, 10% off", amount: -9.95 },
    { label: "Sales tax", amount: 7.39 },
  ],
  total: 96.94,
  delivery: "Arrives Tuesday, 29 December at 14 Alder Lane",
  terms: "Free returns until 28 January.",
}

export const deskOrder: CheckoutOrder = {
  id: "quote_90c4",
  seller: "Plainform Office",
  items: [
    { id: "lamp", name: "Task lamp", detail: "Black", price: 68 },
    { id: "arm", name: "Monitor arm", detail: "Single", price: 89, unavailable: true },
    { id: "mat", name: "Desk mat", detail: "Grey felt", price: 29 },
    { id: "tray", name: "Cable tray", quantity: 2, price: 14.5 },
    { id: "stand", name: "Laptop stand", detail: "Aluminium", price: 42 },
  ],
  charges: [{ label: "Delivery", amount: 9 }],
  total: 266,
  delivery: "Arrives Monday, 4 January at 14 Alder Lane",
}

export const savedCards: CheckoutMethod[] = [
  { id: "visa", label: "Visa ending 4242", detail: "Expires 08/28" },
  { id: "amex", label: "Company Amex ending 1009", detail: "Expires 02/29" },
]
