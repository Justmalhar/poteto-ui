// Highlighted code is sent twice per page, once as HTML and once for React, so every byte per word counts.
// Words in the default color lose their wrapper, and the other common colors become short class names.
const PLAIN = /<span style="--shiki-light:#24292E;--shiki-dark:#E6EDF3">([^<]*)<\/span>/g
const COLORS = [
  "--shiki-light:#D73A49;--shiki-dark:#FF7B72",
  "--shiki-light:#032F62;--shiki-dark:#A5D6FF",
  "--shiki-light:#24292E;--shiki-dark:#FF7B72",
  "--shiki-light:#005CC5;--shiki-dark:#79C0FF",
  "--shiki-light:#6F42C1;--shiki-dark:#79C0FF",
  "--shiki-light:#6F42C1;--shiki-dark:#D2A8FF",
  "--shiki-light:#E36209;--shiki-dark:#FFA657",
  "--shiki-light:#22863A;--shiki-dark:#7EE787",
  "--shiki-light:#005CC5;--shiki-dark:#7EE787",
  "--shiki-light:#6F42C1;--shiki-dark:#FFA657",
  "--shiki-light:#005CC5;--shiki-dark:#FF7B72",
  "--shiki-light:#6A737D;--shiki-dark:#8B949E",
]

/** Goes into the docs layout once. */
export const codeColorCss = COLORS.map((style, i) => `.docs-code .k${i}{${style}}`).join("")

/** A style that is not in the list keeps its attribute, so no color is ever lost. */
export function compactHighlight(html: string) {
  return html.replace(PLAIN, "$1").replace(/<span style="([^"]*)"/g, (span, style) => {
    const i = COLORS.indexOf(style)
    return i < 0 ? span : `<span class="k${i}"`
  })
}
