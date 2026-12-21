const responses = {
  stop: "Use an AbortController for each request. Pass its signal to fetch, then call abort when the reader presses Stop. Keep any text that already arrived.",
  stream: "The server sends UTF-8 text in chunks. TextDecoderStream joins split characters, and the chat adds each chunk to the current answer.",
}

export async function POST(request: Request) {
  const { topic } = await request.json().catch(() => null) ?? {}
  if (topic !== "stop" && topic !== "stream") {
    return new Response("Unknown example", { status: 400 })
  }

  const words = responses[topic as keyof typeof responses].split(" ")
  const encoder = new TextEncoder()
  let index = 0
  const stream = new ReadableStream({
    async pull(controller) {
      await new Promise((resolve) => setTimeout(resolve, 100))
      if (request.signal.aborted) return controller.close()
      const chunk = (index ? " " : "") + words[index++]
      controller.enqueue(encoder.encode(chunk))
      if (index === words.length) controller.close()
    },
  })

  return new Response(stream, {
    headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store" },
  })
}
