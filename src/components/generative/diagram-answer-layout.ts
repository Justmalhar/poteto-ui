type LayoutEdge = { from: string; to: string; label?: string }
type Direction = "down" | "right"

type LayoutSize = {
  direction: Direction
  nodeWidth: number
  nodeHeight: number
  /** Room between two ranks, along the reading direction. */
  rankGap: number
  /** Room between two nodes of one rank. */
  nodeGap: number
}

type LaidEdge = { path: string; tip: string; label: { x: number; y: number } }
type Layout = { width: number; height: number; nodes: Map<string, { x: number; y: number }>; edges: LaidEdge[] }

type Slot = { id: string; rank: number; size: number; at: number }

type Ranking = { ranks: string[][]; back: Set<number> }

/** Gives every node a rank so that links point forward. Links that close a loop are set aside in "back". */
function rankNodes(ids: string[], edges: LayoutEdge[]): Ranking {
  const out = new Map(ids.map((id) => [id, [] as number[]]))
  const incoming = new Set<string>()
  edges.forEach((edge, i) => {
    out.get(edge.from)!.push(i)
    if (edge.from !== edge.to) incoming.add(edge.to)
  })

  const back = new Set<number>()
  const state = new Map<string, "open" | "done">()
  const order: string[] = []
  const visit = (id: string) => {
    state.set(id, "open")
    for (const i of out.get(id)!) {
      const { to } = edges[i]
      if (state.get(to) === "open") back.add(i)
      else if (!state.has(to)) visit(to)
    }
    state.set(id, "done")
    order.unshift(id)
  }
  for (const id of [...ids.filter((id) => !incoming.has(id)), ...ids]) if (!state.has(id)) visit(id)

  const rank = new Map(ids.map((id) => [id, 0]))
  for (const id of order) {
    for (const i of out.get(id)!) if (!back.has(i)) rank.set(edges[i].to, Math.max(rank.get(edges[i].to)!, rank.get(id)! + 1))
  }
  const ranks: string[][] = []
  for (const id of ids) (ranks[rank.get(id)!] ??= []).push(id)
  return { ranks, back }
}

const LANE = 20

/** What the loops add to the breadth of the drawing, with room for a label on the outer one. */
function loopRoom(edges: LayoutEdge[], back: Set<number>) {
  return back.size === 0 ? 0 : back.size * LANE + ([...back].some((i) => edges[i].label) ? 20 : 2)
}

const mean = (values: number[]) => values.reduce((sum, value) => sum + value, 0) / values.length

function layoutDiagram({ ranks, back }: Ranking, edges: LayoutEdge[], size: LayoutSize): Layout {
  const down = size.direction === "down"
  const across = down ? size.nodeWidth : size.nodeHeight
  const along = down ? size.nodeHeight : size.nodeWidth
  const slots = new Map<string, Slot>()
  const rows: Slot[][] = ranks.map((ids, rank) =>
    ids.map((id) => {
      const slot = { id, rank, size: across, at: 0 }
      slots.set(id, slot)
      return slot
    })
  )

  // A link that skips ranks gets a narrow empty slot in each one, so it never runs under a node.
  const before = new Map<Slot, Slot[]>()
  const after = new Map<Slot, Slot[]>()
  const join = (a: Slot, b: Slot) => {
    after.set(a, [...(after.get(a) ?? []), b])
    before.set(b, [...(before.get(b) ?? []), a])
  }
  const routes = edges.map((edge, i) => {
    const from = slots.get(edge.from)!
    const to = slots.get(edge.to)!
    if (back.has(i)) return [from, to]
    const route = [from]
    for (let rank = from.rank + 1; rank < to.rank; rank++) {
      const slot = { id: `${i}:${rank}`, rank, size: 12, at: 0 }
      rows[rank].push(slot)
      route.push(slot)
    }
    route.push(to)
    for (let k = 1; k < route.length; k++) join(route[k - 1], route[k])
    return route
  })

  // A loop leaves on the far side, so the nodes it joins sit there and it never runs behind a neighbor.
  const looped = new Set([...back].flatMap((i) => routes[i]))

  // Each pass sorts a rank by where its neighbors sit, which untangles most crossings.
  for (let pass = 0; pass < 8; pass++) {
    const forward = pass % 2 === 0
    const near = forward ? before : after
    for (const row of forward ? rows : [...rows].reverse()) {
      const weight = new Map(
        row.map((slot, i) => {
          const around = near.get(slot)
          if (looped.has(slot)) return [slot, 2]
          return [slot, around ? mean(around.map((other) => rows[other.rank].indexOf(other) / Math.max(1, rows[other.rank].length - 1))) : i / Math.max(1, row.length - 1)]
        })
      )
      row.sort((a, b) => weight.get(a)! - weight.get(b)!)
    }
  }

  // Then every slot moves toward the middle of its neighbors, as far as the rank has room.
  const spread = (row: Slot[], wish: (slot: Slot) => number) => {
    const wishes = row.map(wish)
    let edge = -Infinity
    row.forEach((slot, i) => {
      slot.at = Math.max(wishes[i], edge + slot.size / 2)
      edge = slot.at + slot.size / 2 + size.nodeGap
    })
    const shift = mean(row.map((slot, i) => wishes[i] - slot.at))
    for (const slot of row) slot.at += shift
  }
  for (const row of rows) spread(row, () => 0)
  for (let pass = 0; pass < 12; pass++) {
    const near = pass % 3 === 2 ? undefined : pass % 3 === 0 ? before : after
    for (const row of pass % 3 === 1 ? [...rows].reverse() : rows) {
      spread(row, (slot) => {
        const around = near ? near.get(slot) : [...(before.get(slot) ?? []), ...(after.get(slot) ?? [])]
        return around?.length ? mean(around.map((other) => other.at)) : slot.at
      })
    }
  }
  // A plain chain runs dead straight wherever nothing is in the way.
  for (const row of rows) {
    row.forEach((slot, i) => {
      const [only, ...others] = before.get(slot) ?? []
      if (!only || others.length > 0 || after.get(only)!.length > 1) return
      const left = row[i - 1]
      const right = row[i + 1]
      const free = (other: Slot | undefined) => !other || Math.abs(other.at - only.at) >= (other.size + slot.size) / 2 + size.nodeGap
      if (free(left) && free(right) && (!left || left.at < only.at) && (!right || right.at > only.at)) slot.at = only.at
    })
  }
  const all = rows.flat()
  const start = Math.min(...all.map((slot) => slot.at - slot.size / 2))
  for (const slot of all) slot.at -= start
  const breadth = Math.max(...all.map((slot) => slot.at + slot.size / 2))

  const top = (rank: number) => rank * (along + size.rankGap)
  const point = (cross: number, main: number) => (down ? `${cross.toFixed(1)} ${main.toFixed(1)}` : `${main.toFixed(1)} ${cross.toFixed(1)}`)
  const place = (cross: number, main: number) => (down ? { x: cross, y: main } : { x: main, y: cross })
  let lanes = 0
  const laid = edges.map((_, i): LaidEdge => {
    const route = routes[i]
    const from = route[0]
    const to = route[route.length - 1]
    if (back.has(i)) {
      // A loop goes round the outside, one lane each.
      const out = breadth + LANE * ++lanes
      const a = top(from.rank) + along / 2 + 6
      const b = top(to.rank) + along / 2 - 6
      const side = to.at + across / 2
      const r = Math.min(10, Math.abs(a - b) / 2)
      const turn = Math.sign(b - a) || -1
      return {
        path: `M${point(from.at + across / 2, a)} L${point(out - r, a)} Q${point(out, a)} ${point(out, a + turn * r)} L${point(out, b - turn * r)} Q${point(out, b)} ${point(out - r, b)} L${point(side + 6, b)}`,
        tip: `M${point(side + 1, b)} L${point(side + 7, b - 3.5)} L${point(side + 7, b + 3.5)} Z`,
        label: place(out, (a + b) / 2),
      }
    }
    let path = `M${point(from.at, top(from.rank) + along)}`
    for (let k = 1; k < route.length; k++) {
      const [a, b] = [route[k - 1], route[k]]
      const y0 = top(a.rank) + along
      const y1 = top(b.rank) - (k === route.length - 1 ? 6 : 0)
      const bend = (y1 - y0) / 2
      path += ` C${point(a.at, y0 + bend)} ${point(b.at, y1 - bend)} ${point(b.at, y1)}`
      if (k < route.length - 1) path += ` L${point(b.at, top(b.rank) + along)}`
    }
    const end = top(to.rank)
    return {
      path,
      tip: `M${point(to.at, end - 1)} L${point(to.at - 3.5, end - 7)} L${point(to.at + 3.5, end - 7)} Z`,
      label: place((from.at + route[1].at) / 2, top(from.rank) + along + size.rankGap / 2),
    }
  })

  const nodes = new Map([...slots].map(([id, slot]) => [id, place(slot.at - across / 2, top(slot.rank))]))
  const length = top(ranks.length - 1) + along
  const total = breadth + loopRoom(edges, back)
  return { width: down ? total : length, height: down ? length : total, nodes, edges: laid }
}

export { rankNodes, layoutDiagram, loopRoom }
export type { Direction, Layout, LayoutEdge }
