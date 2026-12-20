import { CodeBlock } from "@/components/ai/code-block"

const PYTHON = `import httpx

def fetch_page(url: str, timeout: float = 10.0) -> str:
    response = httpx.get(url, timeout=timeout, follow_redirects=True)
    response.raise_for_status()
    return response.text
`

export default function CodeBlockVariants() {
  return (
    <div className="flex w-full max-w-lg flex-col gap-3 rounded-xl bg-card p-5">
      <CodeBlock code={PYTHON} language="python" filename="scraper/fetch.py" lineNumbers />
      <CodeBlock code="uv add httpx && uv run scraper/fetch.py https://example.com" language="bash" showHeader={false} />
    </div>
  )
}
