/** Index just past the next few words of text after from, so scripted replies stream a few words per tick. */
function advanceWords(text: string, from: number, words = 3) {
  const match = text.slice(from).match(new RegExp(`^(\\s*\\S+){1,${words}}`))
  return match ? from + match[0].length : text.length
}

export { advanceWords }
