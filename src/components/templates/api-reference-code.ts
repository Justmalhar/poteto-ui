import type { ApiEndpoint, ApiValue } from "@/components/templates/api-reference-data"

type Snippet = { id: string; label: string; language: string; code: string }
type SnippetInput = { endpoint: ApiEndpoint; url: string; body: Record<string, ApiValue>; keyVariable: string }

// A single quote ends a shell string, so each one is closed, escaped and opened again.
const shell = (text: string) => `'${text.replaceAll("'", `'\\''`)}'`

const python = (value: ApiValue) => (typeof value === "boolean" ? (value ? "True" : "False") : JSON.stringify(value))

function snippets({ endpoint, url, body, keyVariable }: SnippetInput): Snippet[] {
  const { method } = endpoint
  const entries = Object.entries(body)
  const hasBody = entries.length > 0
  const streams = body.stream === true

  const curl = [
    `curl ${streams ? "--no-buffer " : ""}${method === "DELETE" ? "-X DELETE " : ""}${shell(url)}`,
    `  -H "Authorization: Bearer $${keyVariable}"`,
    hasBody && `  -H "Content-Type: application/json"`,
    hasBody && `  -d ${shell(JSON.stringify(body, null, 2)).replaceAll("\n", "\n  ")}`,
  ]
    .filter(Boolean)
    .join(" \\\n")

  const typescript = `const response = await fetch(${JSON.stringify(url)}, {
  method: "${method}",
  headers: {
    Authorization: \`Bearer \${process.env.${keyVariable}}\`,${hasBody ? `\n    "Content-Type": "application/json",` : ""}
  },${hasBody ? `\n  body: JSON.stringify({\n${entries.map(([name, value]) => `    ${name}: ${JSON.stringify(value)},`).join("\n")}\n  }),` : ""}
})
${streams ? `\nfor await (const chunk of response.body.pipeThrough(new TextDecoderStream())) {\n  process.stdout.write(chunk)\n}` : `\nconsole.log(await response.json())`}`

  const python3 = `import os
import requests

response = requests.${method.toLowerCase()}(
    ${JSON.stringify(url)},
    headers={"Authorization": f"Bearer {os.environ['${keyVariable}']}"},${hasBody ? `\n    json={\n${entries.map(([name, value]) => `        "${name}": ${python(value)},`).join("\n")}\n    },` : ""}${streams ? "\n    stream=True," : ""}
)
${streams ? `\nfor line in response.iter_lines(decode_unicode=True):\n    print(line)` : `\nprint(response.json())`}`

  return [
    { id: "curl", label: "curl", language: "bash", code: curl },
    { id: "typescript", label: "TypeScript", language: "typescript", code: typescript },
    { id: "python", label: "Python", language: "python", code: python3 },
  ]
}

export { snippets }
export type { Snippet }
