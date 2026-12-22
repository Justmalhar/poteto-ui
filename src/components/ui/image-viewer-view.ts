// The geometry of a picture in a viewer. Kept free of React so it can be tested alone.

type Point = { x: number; y: number }
type Size = { width: number; height: number }
/** scale is screen pixels per picture pixel. x and y move the picture's center away from the area's center. */
type View = Point & { scale: number }

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))

/** The largest scale that shows the whole picture. Small pictures are not blown up. */
const fitScale = (image: Size, area: Size) => Math.min(1, area.width / image.width, area.height / image.height)

const maxScale = (image: Size, area: Size) => Math.max(4, fitScale(image, area) * 4)

function clampView(view: View, image: Size, area: Size): View {
  const x = Math.max(0, (image.width * view.scale - area.width) / 2)
  const y = Math.max(0, (image.height * view.scale - area.height) / 2)
  return { scale: view.scale, x: clamp(view.x, -x, x), y: clamp(view.y, -y, y) }
}

/** Zooms while the picture under `point` stays where it is. The point is measured from the area's center. */
function zoomAt(view: View, scale: number, point: Point, image: Size, area: Size): View {
  const next = clamp(scale, fitScale(image, area), maxScale(image, area))
  const ratio = next / view.scale
  return clampView({ scale: next, x: point.x - (point.x - view.x) * ratio, y: point.y - (point.y - view.y) * ratio }, image, area)
}

/** A long screenshot or a panorama, which shrinks to a thread when all of it has to fit. */
function isLong(image: Size, area: Size) {
  const shape = Math.max(image.width / image.height, image.height / image.width)
  const fill = Math.max(area.width / image.width, area.height / image.height)
  return shape >= 2.5 && Math.min(1, fill) / fitScale(image, area) >= 1.5
}

/** Shows the whole picture, or the start of a long one at a size that can be read. */
function openingView(image: Size, area: Size): View {
  if (!isLong(image, area)) return { scale: fitScale(image, area), x: 0, y: 0 }
  const scale = Math.min(1, Math.max(area.width / image.width, area.height / image.height))
  return clampView({ scale, x: Infinity, y: Infinity }, image, area)
}

/** Where the picture sits inside a cropped thumbnail, and how much of it the thumbnail cuts off on each side. */
function thumbnailPlace(image: Size, box: Size, cover: boolean, position: Point) {
  const scale = (cover ? Math.max : Math.min)(box.width / image.width, box.height / image.height)
  const spare = { x: image.width * scale - box.width, y: image.height * scale - box.height }
  const left = Math.max(0, spare.x * position.x)
  const top = Math.max(0, spare.y * position.y)
  return {
    scale,
    x: spare.x * (0.5 - position.x),
    y: spare.y * (0.5 - position.y),
    // In picture pixels: top, right, bottom, left.
    crop: [top, Math.max(0, spare.x - left), Math.max(0, spare.y - top), left].map((side) => side / scale),
  }
}

export { clampView, fitScale, isLong, maxScale, openingView, thumbnailPlace, zoomAt }
export type { Point, Size, View }
