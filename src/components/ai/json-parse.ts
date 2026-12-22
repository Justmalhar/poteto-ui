/** One value in the text. open means the text ended before the value did. */
export type JsonNode = { key?: string; open?: boolean } & (
  | { kind: "object" | "array"; children: JsonNode[] }
  | { kind: "string"; value: string }
  // Numbers keep their own digits, because a 19 digit id does not survive a JavaScript number.
  | { kind: "number" | "literal"; value: string }
)

export const isParent = (node: JsonNode): node is Extract<JsonNode, { children: JsonNode[] }> => node.kind === "object" || node.kind === "array"

export type JsonProblem = { message: string; line: number; column: number; source: string }

export type JsonResult = { root?: JsonNode; count: number; problem?: JsonProblem }

const SPACE = /[ \t\n\r]*/y
const NUMBER = /-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?/y
const NUMBER_START = /-?\d*\.?\d*(?:[eE][+-]?\d*)?$/y
const STRING = /"(?:[^"\\\u0000-\u001f]|\\(?:["\\/bfnrt]|u[0-9a-fA-F]{4}))*"/y
const STRING_START = /"(?:[^"\\\u0000-\u001f]|\\(?:["\\/bfnrt]|u[0-9a-fA-F]{4}))*(?:\\(?:u[0-9a-fA-F]{0,3})?)?$/y
const LITERALS = ["true", "false", "null"]

class Stop extends Error {}

const take = (pattern: RegExp, text: string, at: number) => {
  pattern.lastIndex = at
  return pattern.exec(text)?.[0]
}

/**
 * Reads JSON that may be unfinished or broken and keeps everything before the end or the mistake.
 * partial says the text is still arriving or was cut, so an early end is not a mistake.
 */
export function parseJson(text: string, partial = false): JsonResult {
  let at = 0
  let count = 0
  let problem: JsonProblem | undefined
  const stack: Extract<JsonNode, { children: JsonNode[] }>[] = []
  let root: JsonNode | undefined

  const space = () => (at += take(SPACE, text, at)!.length)
  const fail = (message: string): never => {
    const start = text.lastIndexOf("\n", at - 1) + 1
    const end = text.indexOf("\n", at)
    problem = { message, line: text.slice(0, at).split("\n").length, column: at - start + 1, source: text.slice(start, end < 0 ? undefined : end) }
    throw new Stop()
  }
  const ended = () => {
    if (!partial) fail("The text ends before the JSON does")
    throw new Stop()
  }
  const string = () => {
    const whole = take(STRING, text, at)
    if (whole) {
      at += whole.length
      return { value: JSON.parse(whole) as string, open: false }
    }
    const start = take(STRING_START, text, at)
    if (start === undefined) return fail(text[at] === '"' ? "This string has a character or an escape that JSON does not allow" : "Expected a name in double quotes")
    at = text.length
    return { value: JSON.parse(`${start.replace(/\\(?:u[0-9a-fA-F]{0,3})?$/, (tail, index: number) => (/(?:^|[^\\])(?:\\\\)*$/.test(start.slice(0, index)) ? "" : tail))}"`) as string, open: true }
  }
  const add = (node: JsonNode) => {
    count++
    const parent = stack.at(-1)
    if (parent) parent.children.push(node)
    else root = node
  }

  // A loop with its own stack, so deeply nested data cannot overflow the call stack.
  const value = (key?: string) => {
    if (at >= text.length) ended()
    const char = text[at]
    if (char === "{" || char === "[") {
      const node = { key, kind: char === "{" ? "object" : "array", children: [], open: true } as Extract<JsonNode, { children: JsonNode[] }>
      add(node)
      stack.push(node)
      at++
      return
    }
    if (char === '"') {
      const { value, open } = string()
      add({ key, kind: "string", value, open })
      if (open) ended()
      return
    }
    const number = take(NUMBER, text, at)
    const rest = take(NUMBER_START, text, at)
    // Text that stops right after a digit may still get another one.
    if (rest && at + rest.length === text.length && (partial || !number || number.length < rest.length)) {
      at = text.length
      add({ key, kind: "number", value: rest, open: partial && stack.length > 0 })
      if (stack.length || !number) ended()
      return
    }
    if (number) {
      at += number.length
      add({ key, kind: "number", value: number })
      return
    }
    const left = text.slice(at, at + 5)
    const literal = LITERALS.find((word) => left.startsWith(word))
    if (literal) {
      at += literal.length
      add({ key, kind: "literal", value: literal })
      return
    }
    if (at + left.length === text.length && LITERALS.some((word) => word.startsWith(left))) {
      add({ key, kind: "literal", value: left, open: true })
      at = text.length
      ended()
    }
    fail("Expected a value")
  }

  try {
    space()
    value()
    while (stack.length) {
      const parent = stack[stack.length - 1]
      const closer = parent.kind === "object" ? "}" : "]"
      space()
      if (at >= text.length) ended()
      if (text[at] === closer) {
        at++
        parent.open = false
        stack.pop()
        continue
      }
      if (parent.children.length) {
        if (text[at] !== ",") fail(`Expected a comma or ${closer}`)
        at++
        space()
        if (at >= text.length) ended()
        if (text[at] === closer) fail(`Remove the comma before ${closer}`)
      }
      if (parent.kind === "array") {
        value()
        continue
      }
      const { value: key, open } = string()
      if (open) ended()
      space()
      if (at >= text.length) ended()
      if (text[at] !== ":") fail("Expected a colon after the name")
      at++
      space()
      value(key)
    }
    space()
    if (at < text.length) fail("There is more text after the JSON ends")
  } catch (error) {
    if (!(error instanceof Stop)) throw error
  }
  return { root, count, problem }
}

/** Back to text, with hidden values masked. */
export function writeJson(node: JsonNode, hidden: (node: JsonNode, trail: JsonNode[]) => boolean, trail: JsonNode[] = []): string {
  const pad = "  ".repeat(trail.length)
  if (hidden(node, trail)) return '"[hidden]"'
  if (!isParent(node)) return node.kind === "string" ? JSON.stringify(node.value) : node.value
  const [open, close] = node.kind === "object" ? "{}" : "[]"
  if (!node.children.length) return open + close
  const inner = node.children.map((child) => `${pad}  ${child.key === undefined ? "" : `${JSON.stringify(child.key)}: `}${writeJson(child, hidden, [...trail, node])}`)
  return `${open}\n${inner.join(",\n")}\n${pad}${close}`
}
