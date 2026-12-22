// The hero artwork as a scene with depth. coast-depth.webp holds two stacked maps: how near each pixel is,
// and which pixels belong to the meadow and Poteto. The shader walks from near to far and stops at the first
// surface it meets, so near things move more than far things and cover what is behind them. Surfaces are thin:
// a ray can pass behind Poteto and find nothing, where the scene moved and left a gap. The gap is filled with
// the background beside it, mirrored at the point where the ray went behind.

const VERTEX = `attribute vec2 corner; varying vec2 uv;
void main() { uv = vec2(corner.x, 1.0 - corner.y); gl_Position = vec4(corner * 2.0 - 1.0, 0.0, 1.0); }`

const FRAGMENT = `precision highp float;
varying vec2 uv;
uniform sampler2D art, map;
uniform vec2 shift;
uniform float time, front, night;

float depth(vec2 p) { return texture2D(map, vec2(p.x, clamp(p.y, 0.002, 0.996) * 0.5)).r; }
float matte(vec2 p) { return texture2D(map, vec2(p.x, 0.5 + clamp(p.y, 0.004, 0.998) * 0.5)).r; }

void main() {
  vec2 p = uv;
  float open = 1.0;
  bool hit = false;
  for (int i = 0; i < 28; i++) {
    float layer = 1.0 - float(i) / 27.0;
    p = uv + shift * layer;
    float gap = depth(p) - layer;
    if (gap >= -0.02 && gap < 0.09) { hit = true; break; }
    if (gap < 0.0) open = layer;
  }
  if (!hit) p = uv + shift * (2.0 * open - depth(uv + shift * open));
  float near = depth(p);

  // Wind: the closest flowers and grass lean a little, more at the top of the blade.
  float wind = smoothstep(0.84, 0.98, near) * (1.0 - smoothstep(0.9, 1.0, p.y));
  p.x += wind * 0.0016 * sin(time * 1.3 + p.x * 26.0);

  // Water: a fine sideways ripple below the horizon, only where the picture is open sea.
  vec3 base = texture2D(art, p).rgb;
  float sea = smoothstep(0.79, 0.81, p.y) * (1.0 - smoothstep(0.34, 0.46, near));
  sea *= smoothstep(0.02, 0.14, base.b - base.r);
  p.x += sea * (0.0011 * sin(p.y * 720.0 - time * 1.7) + 0.0008 * sin(p.y * 310.0 + time));
  vec3 color = texture2D(art, p).rgb;

  // Stars: each bright point in the open night sky breathes at its own pace.
  float light = dot(color, vec3(0.299, 0.587, 0.114));
  float star = night * (1.0 - smoothstep(0.1, 0.2, near)) * smoothstep(0.16, 0.4, light) * (1.0 - step(0.5, p.y));
  float own = fract(sin(dot(floor(p * vec2(160.0, 66.0)), vec2(12.9898, 78.233))) * 43758.5453);
  color *= 1.0 + star * 0.55 * sin(time * (0.6 + own * 1.6) + own * 6.28);

  float alpha = mix(1.0, matte(p), front);
  gl_FragColor = vec4(color * alpha, alpha);
}`

export type Coast = { draw: (shiftX: number, shiftY: number, seconds: number) => void; setArt: (url: string, night: boolean) => Promise<void>; dispose: () => void }

function load(url: string) {
  const image = new Image()
  image.src = url
  return image.decode().then(() => image)
}

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type)!
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  return shader
}

// Returns null when WebGL is missing or slow, and the CSS artwork underneath stays as it is.
export async function createCoast(back: HTMLCanvasElement, front: HTMLCanvasElement | null, mapUrl: string): Promise<Coast | null> {
  const gl = back.getContext("webgl", { alpha: true, antialias: false, premultipliedAlpha: true, failIfMajorPerformanceCaveat: true })
  if (!gl || gl.isContextLost()) return null
  const overlay = front?.getContext("2d")

  const program = gl.createProgram()!
  gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERTEX))
  gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAGMENT))
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
  gl.useProgram(program)
  const corners = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, corners)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW)
  const corner = gl.getAttribLocation(program, "corner")
  gl.enableVertexAttribArray(corner)
  gl.vertexAttribPointer(corner, 2, gl.FLOAT, false, 0, 0)

  const at = (name: string) => gl.getUniformLocation(program, name)
  const uniforms = { shift: at("shift"), time: at("time"), front: at("front"), night: at("night") }
  const texture = (unit: number, name: string) => {
    const made = gl.createTexture()
    gl.activeTexture(gl.TEXTURE0 + unit)
    gl.bindTexture(gl.TEXTURE_2D, made)
    for (const wrap of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, wrap, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.uniform1i(at(name), unit)
    return made
  }
  const upload = (unit: number, image: HTMLImageElement) => {
    gl.activeTexture(gl.TEXTURE0 + unit)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image)
  }
  const textures = [texture(0, "art"), texture(1, "map")]
  upload(1, await load(mapUrl))

  return {
    async setArt(url, night) {
      upload(0, await load(url))
      gl.uniform1f(uniforms.night, night ? 1 : 0)
    },
    draw(x, y, seconds) {
      const { width, height } = back
      gl.viewport(0, 0, width, height)
      gl.uniform2f(uniforms.shift, x, y)
      gl.uniform1f(uniforms.time, seconds)
      if (front && overlay) {
        if (front.width !== width || front.height !== height) Object.assign(front, { width, height })
        gl.uniform1f(uniforms.front, 1)
        gl.clear(gl.COLOR_BUFFER_BIT)
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
        overlay.clearRect(0, 0, width, height)
        overlay.drawImage(back, 0, 0)
      }
      gl.uniform1f(uniforms.front, 0)
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
    },
    // The context itself must survive: a canvas returns the same one when the effect runs again.
    dispose() {
      textures.forEach((made) => gl.deleteTexture(made))
      gl.deleteBuffer(corners)
      gl.deleteProgram(program)
    },
  }
}
