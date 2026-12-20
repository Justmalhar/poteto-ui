"use client"

import * as React from "react"
import { BellIcon, HeadsetIcon, MapIcon, PlusIcon, TruckIcon, UmbrellaIcon } from "lucide-react"
import { AnswerCardAction } from "@/components/generative/answer-card"
import { EventCard } from "@/components/generative/event-card"
import { OrderStatus } from "@/components/generative/order-status"
import { PlaceCard } from "@/components/generative/place-card"
import { StockCard } from "@/components/generative/stock-card"
import { TableAnswer } from "@/components/generative/table-answer"
import { WeatherCard } from "@/components/generative/weather-card"
import type { ToolScript } from "@/components/templates/generative-chat-data"

type GenerativeChatCardProps = {
  tool: ToolScript
  /** While the tool runs every card renders its own skeleton in the final shape. */
  loading: boolean
  added: boolean
  onAdd: () => void
}

function GenerativeChatCard({ tool, loading, added, onAdd }: GenerativeChatCardProps) {
  switch (tool.card) {
    case "weather":
      return (
        <WeatherCard
          data={loading ? undefined : tool.data}
          actions={
            <>
              <AnswerCardAction variant="default">
                <UmbrellaIcon data-icon="inline-start" aria-hidden />
                Rain alerts
              </AnswerCardAction>
              <AnswerCardAction>
                <MapIcon data-icon="inline-start" aria-hidden />
                Radar
              </AnswerCardAction>
            </>
          }
        />
      )
    case "stock":
      return (
        <StockCard
          data={loading ? undefined : tool.data}
          actions={
            <>
              <AnswerCardAction variant="default">
                <PlusIcon data-icon="inline-start" aria-hidden />
                Watchlist
              </AnswerCardAction>
              <AnswerCardAction>
                <BellIcon data-icon="inline-start" aria-hidden />
                Price alert
              </AnswerCardAction>
            </>
          }
        />
      )
    case "order":
      return (
        <OrderStatus
          data={loading ? undefined : tool.data}
          actions={
            <>
              <AnswerCardAction variant="default">
                <TruckIcon data-icon="inline-start" aria-hidden />
                Track package
              </AnswerCardAction>
              <AnswerCardAction>
                <HeadsetIcon data-icon="inline-start" aria-hidden />
                Contact support
              </AnswerCardAction>
            </>
          }
        />
      )
    case "place":
      return <PlaceCard data={loading ? undefined : tool.data} />
    case "event":
      return <EventCard data={loading ? undefined : tool.data} added={added} onAdd={onAdd} />
    case "table":
      return <TableAnswer data={loading ? undefined : tool.data} />
  }
}

export { GenerativeChatCard }
