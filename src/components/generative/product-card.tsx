"use client"

import * as React from "react"
import { BellIcon, BellRingIcon, CheckIcon, MinusIcon, PlusIcon, ShoppingBagIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Skeleton } from "@/components/ui/skeleton"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { NumberTicker } from "@/components/ai/number-ticker"
import { Stars } from "@/components/generative/stars"
import {
  AnswerCard,
  AnswerCardAction,
  AnswerCardBody,
  AnswerCardFooter,
  AnswerCardHeader,
  type AnswerCardStateProps,
} from "@/components/generative/answer-card"

type ProductArt = "bottle" | "box" | "round"

type ProductVariantOption = {
  id: string
  label: string
  /** A CSS color for a colour chip; it also tints the drawn product. */
  swatch?: string
  available?: boolean
  /** Replaces the product price while this option is picked. */
  price?: number
}

type ProductVariantGroup = { name: string; options: ProductVariantOption[] }

type ProductStock = "in" | "low" | "out"

/** Mirrors a search_products tool output for one product. */
type ProductData = {
  id: string
  name: string
  brand?: string
  price: number
  /** Shown struck through beside the price when it is higher. */
  originalPrice?: number
  currency?: string
  rating: number
  reviewCount: number
  stock: ProductStock
  /** Units left; drives the low stock line and the stepper's ceiling. */
  stockCount?: number
  /** Shipping or restock line, such as "Free delivery Tue, Dec 29". */
  delivery?: string
  variants?: ProductVariantGroup[]
  /** The drawn stand in for a product photo. */
  art?: ProductArt
  /** A CSS color for the drawn product when no colour option is picked. */
  tone?: string
  /** Short spec rows used by ProductCompareCard. */
  specs?: { label: string; value: string }[]
  /** A short tag such as "Best value". */
  tag?: string
}

type ProductCardBaseProps = Omit<React.ComponentProps<typeof AnswerCard>, "children"> &
  AnswerCardStateProps & { source?: string; actions?: React.ReactNode }

type ProductCardProps = ProductCardBaseProps & {
  data?: ProductData
  /** Option id picked at first per variant group name. Defaults to each group's first available option. */
  defaultSelection?: Record<string, string>
  onAddToCart?: (product: ProductData, quantity: number, selection: Record<string, string>) => void
  onNotify?: (product: ProductData) => void
}

type ProductCompareCardProps = ProductCardBaseProps & {
  data?: ProductData[]
  title?: string
  onAddToCart?: (product: ProductData) => void
}

const money = (value: number, currency = "USD") =>
  new Intl.NumberFormat("en-US", { style: "currency", currency }).format(value)
const count = (value: number) => new Intl.NumberFormat("en-US").format(value)

function Rating({ rating, reviews }: { rating: number; reviews: number }) {
  return (
    <span className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-ui font-medium">
      <span className="text-foreground tabular-nums">{rating.toFixed(1)}</span>
      <Stars value={rating} />
      <span className="sr-only">out of 5 stars,</span>
      <span className="text-muted-foreground tabular-nums">{count(reviews)} reviews</span>
    </span>
  )
}

// ponytail: drawn shapes, not photos; swap ProductArtTile for an <img> when the tool returns one
function ProductArtTile({ art = "box", tone = "var(--chart-1)", className }: { art?: ProductArt; tone?: string; className?: string }) {
  const fill = `color-mix(in srgb, ${tone} 78%, var(--card))`
  const deep = `color-mix(in srgb, ${tone} 92%, var(--foreground))`
  return (
    <div
      aria-hidden
      className={cn("relative flex items-center justify-center overflow-hidden rounded-md shadow-ring-inset", className)}
      style={{
        background: `radial-gradient(120% 90% at 30% 20%, color-mix(in srgb, ${tone} 10%, var(--card)), color-mix(in srgb, ${tone} 24%, var(--card)))`,
      }}
    >
      <span className="absolute bottom-[14%] aspect-[6/1] h-[7%] rounded-full bg-foreground/10 blur-[3px]" />
      {art === "bottle" && (
        <span className="relative flex aspect-[5/12] h-[66%] flex-col items-center">
          <span className="h-[14%] w-[44%] rounded-t-xs" style={{ background: deep }} />
          <span className="w-full flex-1 rounded-t-[40%] rounded-b-sm shadow-ring-inset" style={{ background: fill }}>
            <span className="mx-auto mt-[45%] block h-[22%] w-[70%] rounded-dot bg-card/70" />
          </span>
        </span>
      )}
      {art === "box" && (
        <span className="relative aspect-[6/5] h-[50%] rounded-sm shadow-ring-inset" style={{ background: fill }}>
          <span className="absolute inset-x-0 top-[22%] h-px bg-foreground/15" />
          <span className="absolute top-[42%] left-[18%] h-[10%] w-[38%] rounded-dot bg-card/70" />
        </span>
      )}
      {art === "round" && (
        <span className="relative flex aspect-square h-[58%] items-center justify-center rounded-full shadow-ring-inset" style={{ background: fill }}>
          <span className="aspect-square h-[56%] rounded-full shadow-[inset_0_0_0_3px_color-mix(in_srgb,var(--card)_55%,transparent)]" style={{ background: deep }} />
        </span>
      )}
      <span className="absolute inset-0 bg-[linear-gradient(135deg,color-mix(in_srgb,var(--card)_35%,transparent),transparent_45%)]" />
    </div>
  )
}

function StockLine({ stock, stockCount, delivery }: Pick<ProductData, "stock" | "stockCount" | "delivery">) {
  const label =
    stock === "out" ? "Out of stock" : stock === "low" ? `Only ${stockCount ?? "a few"} left` : "In stock"
  return (
    <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-ui font-medium">
      <span className="inline-flex items-center gap-1.5">
        <span
          aria-hidden
          className={cn(
            "size-1.5 rounded-full",
            stock === "out" ? "bg-destructive" : stock === "low" ? "bg-warn" : "bg-ok"
          )}
        />
        <span className={stock === "out" ? "text-destructive" : "text-foreground"}>{label}</span>
      </span>
      {delivery && <span className="text-muted-foreground">{delivery}</span>}
    </p>
  )
}

function QuantityStepper({ value, max, onChange }: { value: number; max: number; onChange: (n: number) => void }) {
  const button =
    "relative flex size-7 items-center justify-center rounded-full text-ink-3 outline-none transition-[background-color,color,scale] duration-[160ms] ease-out-soft after:absolute after:-inset-x-1 after:-inset-y-2 hover:bg-wash-firm hover:text-foreground focus-visible:shadow-focus active:not-disabled:scale-[0.96] disabled:opacity-40 motion-reduce:transition-none"
  return (
    <div role="group" aria-label="Quantity" className="flex h-7 items-center rounded-full bg-wash">
      <button type="button" aria-label="Decrease quantity" disabled={value <= 1} onClick={() => onChange(value - 1)} className={button}>
        <MinusIcon aria-hidden className="size-3.5" />
      </button>
      <output aria-live="polite" className="min-w-6 text-center text-ui font-medium text-foreground tabular-nums">
        {value}
      </output>
      <button type="button" aria-label="Increase quantity" disabled={value >= max} onClick={() => onChange(value + 1)} className={button}>
        <PlusIcon aria-hidden className="size-3.5" />
      </button>
    </div>
  )
}

function VariantPicker({
  group,
  value,
  onChange,
}: {
  group: ProductVariantGroup
  value?: string
  onChange: (id: string) => void
}) {
  const id = React.useId()
  const picked = group.options.find((o) => o.id === value)
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <span id={id} className="text-caption font-medium text-muted-foreground">
        {group.name}
        {picked && <span className="text-foreground">: {picked.label}</span>}
      </span>
      <ToggleGroup
        variant="outline"
        size="sm"
        spacing={1.5}
        aria-labelledby={id}
        value={value ? [value] : []}
        onValueChange={(v: string[]) => v[0] && onChange(v[0])}
        className="flex-wrap"
      >
        {group.options.map((o) => (
          <ToggleGroupItem
            key={o.id}
            value={o.id}
            disabled={o.available === false}
            aria-label={o.available === false ? `${o.label}, unavailable` : o.label}
            className={cn("disabled:opacity-100 disabled:text-ink-52 disabled:line-through", o.swatch && "pl-1.5")}
          >
            {o.swatch && <span aria-hidden className="size-4 rounded-full shadow-ring-inset" style={{ background: o.swatch }} />}
            {o.label}
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
    </div>
  )
}

function ProductSkeleton({ groups = 2 }: { groups?: number }) {
  return (
    <div className="flex flex-col gap-4 @md/answer-card:grid @md/answer-card:grid-cols-[176px_1fr]">
      <Skeleton className="h-40 w-full rounded-md @md/answer-card:h-full @md/answer-card:min-h-44" />
      <div className="flex flex-col gap-3">
        <Skeleton className="my-[1.5px] h-3.5 w-40 max-w-full rounded-full" />
        <Skeleton className="h-8 w-32 rounded-xs" />
        {Array.from({ length: groups }, (_, i) => (
          <div key={i} className="flex flex-col gap-1.5">
            <Skeleton className="my-0.5 h-3 w-20 rounded-full" />
            <Skeleton className="h-7 w-52 max-w-full rounded-full" />
          </div>
        ))}
        <Skeleton className="my-[1.5px] h-3.5 w-36 max-w-full rounded-full" />
      </div>
    </div>
  )
}

function ProductCard(props: ProductCardProps) {
  return <ProductCardContent key={props.data?.id} {...props} />
}

function ProductCardContent({ data, defaultSelection, onAddToCart, onNotify, actions, source, state = "ready", ...props }: ProductCardProps) {
  const [choices, setChoices] = React.useState<Record<string, string>>(() => defaultSelection ?? {})
  const [wantedQuantity, setQuantity] = React.useState(1)
  const [added, setAdded] = React.useState(false)
  const [notify, setNotify] = React.useState(false)

  const groups = (data?.variants ?? []).filter((group) => group.options.length)
  const picked = groups.flatMap((group) => {
    const available = group.options.filter((option) => option.available !== false)
    const choice = choices[group.name]
    const option = available.find((option) => option.id === choice) ?? available[0]
    return option ? [{ group: group.name, option }] : []
  })
  const selection = Object.fromEntries(picked.map(({ group, option }) => [group, option.id]))
  const price = picked.findLast(({ option }) => option.price !== undefined)?.option.price ?? data?.price ?? 0
  const tone = picked.find(({ option }) => option.swatch)?.option.swatch ?? data?.tone
  const currency = data?.currency ?? "USD"
  const off = data?.originalPrice && data.originalPrice > price ? Math.round((1 - price / data.originalPrice) * 100) : 0
  const maxQuantity = Math.min(data?.stockCount ?? 10, 10)
  const quantity = Math.min(wantedQuantity, maxQuantity)
  const out = data?.stock === "out" || data?.stockCount === 0 || picked.length < groups.length

  return (
    <AnswerCard state={data || state === "error" ? state : "loading"} {...props}>
      <AnswerCardHeader
        icon={<ShoppingBagIcon />}
        title={data?.name ?? "Product"}
        source={source ?? data?.brand ?? "Shopping"}
        action={data?.tag && <Badge variant="wash">{data.tag}</Badge>}
      />
      <AnswerCardBody skeleton={<ProductSkeleton groups={data && groups.length} />}>
        {data && (
          <div className="flex flex-col gap-4 @md/answer-card:grid @md/answer-card:grid-cols-[176px_1fr]">
            <ProductArtTile
              art={data.art}
              tone={tone}
              className={cn("h-40 @md/answer-card:h-full @md/answer-card:min-h-44", out && "grayscale-[0.6]")}
            />
            <div className="flex min-w-0 flex-col gap-3">
              <Rating rating={data.rating} reviews={data.reviewCount} />
              <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                <NumberTicker value={price} format={{ style: "currency", currency }} className="text-figure font-medium text-foreground" />
                {off > 0 && data.originalPrice && (
                  <>
                    <s className="text-label font-medium text-muted-foreground tabular-nums">
                      <span className="sr-only">Was </span>
                      {money(data.originalPrice, currency)}
                    </s>
                    <Badge variant="ok" className="self-center">
                      {off}% off
                    </Badge>
                  </>
                )}
              </div>
              {groups.map((g) => (
                <VariantPicker
                  key={g.name}
                  group={g}
                  value={selection[g.name]}
                  onChange={(id) => {
                    setChoices((s) => ({ ...s, [g.name]: id }))
                    setAdded(false)
                  }}
                />
              ))}
              <StockLine stock={out ? "out" : data.stock} stockCount={data.stockCount} delivery={data.delivery} />
            </div>
          </div>
        )}
      </AnswerCardBody>
      <AnswerCardFooter>
        {out ? (
          <AnswerCardAction
            variant={notify ? "secondary" : "default"}
            aria-pressed={notify}
            onClick={() => {
              setNotify((n) => !n)
              if (data && !notify) onNotify?.(data)
            }}
          >
            {notify ? <BellRingIcon data-icon="inline-start" aria-hidden /> : <BellIcon data-icon="inline-start" aria-hidden />}
            {notify ? "We will email you" : "Notify me"}
          </AnswerCardAction>
        ) : (
          <>
            <QuantityStepper
              value={quantity}
              max={maxQuantity}
              onChange={(n) => {
                setQuantity(n)
                setAdded(false)
              }}
            />
            <AnswerCardAction
              variant={added ? "secondary" : "default"}
              aria-live="polite"
              onClick={() => {
                if (!data || added) return
                setAdded(true)
                onAddToCart?.(data, quantity, selection)
              }}
            >
              {added ? <CheckIcon data-icon="inline-start" aria-hidden /> : <ShoppingBagIcon data-icon="inline-start" aria-hidden />}
              {added ? `Added ${quantity} to cart` : `Add to cart, ${money(price * quantity, currency)}`}
            </AnswerCardAction>
          </>
        )}
        {actions}
      </AnswerCardFooter>
    </AnswerCard>
  )
}

function CompareSkeleton() {
  return (
    <div className="grid gap-2 @lg/answer-card:grid-cols-3">
      {Array.from({ length: 3 }, (_, i) => (
        <Skeleton key={i} className="h-[149px] rounded-md @lg/answer-card:h-[346px]" />
      ))}
    </div>
  )
}

function CompareTile({ product, onAdd }: { product: ProductData; onAdd?: (p: ProductData) => void }) {
  const [added, setAdded] = React.useState(false)
  const out = product.stock === "out"
  return (
    <li className="flex min-w-0 gap-3 rounded-md bg-wash-faint p-2.5 @lg/answer-card:flex-col">
      <ProductArtTile art={product.art} tone={product.tone} className="size-20 shrink-0 rounded-sm @lg/answer-card:h-28 @lg/answer-card:w-full" />
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="truncate text-ui font-medium text-foreground">{product.name}</span>
          {(product.brand || product.tag) && (
            <span className="flex min-h-[18px] min-w-0 flex-wrap items-center gap-x-1.5 gap-y-1">
              {product.brand && <span className="truncate text-caption font-medium text-muted-foreground">{product.brand}</span>}
              {product.tag && (
                <Badge variant="ok" className="h-[18px] px-1.5">
                  {product.tag}
                </Badge>
              )}
            </span>
          )}
        </div>
        <span className="flex flex-wrap items-center gap-x-1.5 text-caption font-medium">
          <span className="text-foreground tabular-nums">{product.rating.toFixed(1)}</span>
          <Stars value={product.rating} className="[&_svg]:size-3" />
          <span className="sr-only">out of 5 stars</span>
          <span className="text-muted-foreground tabular-nums">({count(product.reviewCount)})</span>
        </span>
        <span className="flex flex-wrap items-baseline gap-x-1.5">
          <span className="text-title font-medium text-foreground tabular-nums">{money(product.price, product.currency)}</span>
          {product.originalPrice && product.originalPrice > product.price && (
            <s className="text-caption font-medium text-muted-foreground tabular-nums">
              <span className="sr-only">Was </span>
              {money(product.originalPrice, product.currency)}
            </s>
          )}
        </span>
        {product.specs && (
          <dl className="hidden flex-col gap-1 border-t border-border pt-2 @lg/answer-card:flex">
            {product.specs.map((s) => (
              <div key={s.label} className="flex items-baseline justify-between gap-2 text-caption font-medium">
                <dt className="shrink-0 text-muted-foreground">{s.label}</dt>
                <dd className="truncate text-right text-foreground">{s.value}</dd>
              </div>
            ))}
          </dl>
        )}
        <div className="mt-auto flex flex-wrap items-center gap-1.5 pt-1">
          <AnswerCardAction
            variant={added ? "secondary" : "default"}
            disabled={out}
            aria-label={added ? `${product.name} added to cart` : `Add ${product.name} to cart`}
            onClick={() => {
              if (added) return
              setAdded(true)
              onAdd?.(product)
            }}
          >
            {added ? <CheckIcon data-icon="inline-start" aria-hidden /> : <PlusIcon data-icon="inline-start" aria-hidden />}
            {out ? "Sold out" : added ? "Added" : "Add"}
          </AnswerCardAction>
        </div>
      </div>
    </li>
  )
}

function ProductCompareCard({ data, title, onAddToCart, actions, source, state = "ready", ...props }: ProductCompareCardProps) {
  const products = data?.slice(0, 3) ?? []
  return (
    <AnswerCard state={data || state === "error" ? state : "loading"} {...props}>
      <AnswerCardHeader
        icon={<ShoppingBagIcon />}
        title={title ?? (products.length ? `${products.length} picks compared` : "Compare")}
        source={source ?? "Shopping"}
      />
      <AnswerCardBody skeleton={<CompareSkeleton />}>
        {products.length > 0 && (
          <ul className="grid gap-2 @lg/answer-card:grid-cols-3">
            {products.map((p) => (
              <CompareTile key={p.id} product={p} onAdd={onAddToCart} />
            ))}
          </ul>
        )}
      </AnswerCardBody>
      {actions && <AnswerCardFooter>{actions}</AnswerCardFooter>}
    </AnswerCard>
  )
}

export { ProductCard, ProductCompareCard }
export type {
  ProductCardProps,
  ProductCompareCardProps,
  ProductData,
  ProductVariantGroup,
  ProductVariantOption,
  ProductStock,
  ProductArt,
}
