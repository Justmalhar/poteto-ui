const RATE = 8000

/** Stands in for a voice service: a soft hum with one swell per word, as a WAV the player can load and seek. */
export function hum(text: string, pitch = 150) {
  const words = Array.from(text.matchAll(/\S+/g), (match) => match[0])
  const starts: number[] = []
  let duration = 0
  for (const word of words) {
    starts.push(duration)
    duration += 0.16 + word.length * 0.045 + (/[.,:]$/.test(word) ? 0.22 : 0)
  }
  const samples = Math.ceil(duration * RATE)
  const view = new DataView(new ArrayBuffer(44 + samples))
  const put = (at: number, chars: string) => [...chars].forEach((char, index) => view.setUint8(at + index, char.charCodeAt(0)))
  put(0, "RIFF")
  view.setUint32(4, 36 + samples, true)
  put(8, "WAVEfmt ")
  view.setUint32(16, 16, true)
  view.setUint16(20, 1, true)
  view.setUint16(22, 1, true)
  view.setUint32(24, RATE, true)
  view.setUint32(28, RATE, true)
  view.setUint16(32, 1, true)
  view.setUint16(34, 8, true)
  put(36, "data")
  view.setUint32(40, samples, true)
  let word = 0
  for (let index = 0; index < samples; index++) {
    const second = index / RATE
    while (word + 1 < starts.length && starts[word + 1] <= second) word++
    const length = 0.12 + words[word].length * 0.045
    const swell = Math.sin(Math.PI * Math.min(1, (second - starts[word]) / length))
    view.setUint8(44 + index, 128 + 22 * swell * Math.sin(2 * Math.PI * (pitch + (words[word].length % 4) * 12) * second))
  }
  let bytes = ""
  for (let index = 0; index < view.byteLength; index += 4096) bytes += String.fromCharCode(...new Uint8Array(view.buffer, index, Math.min(4096, view.byteLength - index)))
  return { src: `data:audio/wav;base64,${btoa(bytes)}`, duration, words: starts }
}
