// Draws the turning pages as smooth curved sheets with WebGL 2, over the book, using the same camera as the CSS.
// Each sheet is a grid of points bent along its width; the page pictures come from public/pages.
const COLS = 44, ROWS = 8, N = (COLS + 1) * (ROWS + 1)
const VS = `#version 300 es
in vec3 at; in vec2 uv; in float turn;
uniform mat4 M; uniform vec3 cam; uniform vec2 size;
out vec2 p; out float c; out float s;
void main() {
  vec4 q = M * vec4(at, 1.);
  float w = 1. - q.z / cam.z;
  vec2 e = cam.xy + (q.xy - cam.xy) / w;
  gl_Position = vec4((e / size * 2. - 1.) * vec2(1., -1.) * w, -q.z / 6000. * w, w);
  p = uv; c = cos(turn); s = sin(turn);
}`
const FS = `#version 300 es
precision highp float;
in vec2 p; in float c; in float s;
uniform sampler2D front, back; uniform vec2 has, page; uniform float seen; out vec4 o;
const vec3 PAPER = vec3(.980, .965, .925);
// the same shade along the fold as .pg::after in home.css
float fold(float x) {
  float a = mix(.40, .22, smoothstep(0., .02, x)); a = mix(a, .10, smoothstep(.02, .06, x)); a = mix(a, .035, smoothstep(.06, .13, x));
  a = mix(a, 0., smoothstep(.13, .24, x)); return mix(a, .06, smoothstep(.8, 1., x));
}
void main() {
  bool f = gl_FrontFacing;
  float face = f ? c : -c;                                     // 1 when it lies flat and faces the reader
  vec2 a = vec2(p.x, p.y), b = vec2(1. - p.x, p.y);
  vec3 A = has.x > .5 ? texture(front, a).rgb : PAPER, B = has.y > .5 ? texture(back, b).rgb : PAPER;
  vec3 col = f ? A : B, other = f ? B : A;
  float up = clamp(1. - face, 0., 1.);
  col *= mix(vec3(1.), other, .09 * min(up * 1.6, 1.));        // held up to the light, the other side shows through a little
  col = mix(col, vec3(60., 45., 25.) / 255., fold(p.x));
  float light = 1. - .21 * up - .08 * up * up;
  light += (f ? -.05 : .055) * s * (1. - up * .5);             // the light comes from the upper left
  col *= light;
  // rounded outer corners, and a soft edge
  vec2 d = vec2((1. - p.x) * page.x, min(p.y, 1. - p.y) * page.y), k = max(vec2(5.) - d, 0.);
  float edge = length(k) - 5., px = fwidth(d.x) + .001;
  o = vec4(col, 1.) * (1. - smoothstep(-.7, .7, edge)) * seen;
}`

export async function makeCurl(canvas) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true, powerPreference: 'high-performance' })
  if (!gl) return null
  let lost = false
  canvas.addEventListener('webglcontextlost', () => { lost = true })
  const prog = gl.createProgram()
  for (const [t, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]]) { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(prog, s) }
  gl.linkProgram(prog)
  // the graphics chip builds the program in the background; asking for the result early would stall the page
  const quick = gl.getExtension('KHR_parallel_shader_compile')
  if (quick) while (!gl.getProgramParameter(prog, quick.COMPLETION_STATUS_KHR)) await new Promise((ok) => setTimeout(ok, 40))
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.warn(gl.getProgramInfoLog(prog)); return null }
  gl.useProgram(prog)
  const U = Object.fromEntries(['M', 'cam', 'size', 'front', 'back', 'has', 'page', 'seen'].map((n) => [n, gl.getUniformLocation(prog, n)]))
  const data = new Float32Array(N * 6), idx = new Uint16Array(COLS * ROWS * 6)
  for (let r = 0, k = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) { const a = r * (COLS + 1) + c, b = a + COLS + 1; idx.set([a, b, a + 1, a + 1, b, b + 1], k); k += 6 }
  for (let r = 0, k = 0; r <= ROWS; r++) for (let c = 0; c <= COLS; c++, k += 6) { data[k + 3] = c / COLS; data[k + 4] = r / ROWS }
  const buf = gl.createBuffer(), ib = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buf)
  gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW)
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib)
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idx, gl.STATIC_DRAW)
  for (const [n, size, off] of [['at', 3, 0], ['uv', 2, 3], ['turn', 1, 5]]) { const l = gl.getAttribLocation(prog, n); gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, size, gl.FLOAT, false, 24, off * 4) }
  gl.uniform1i(U.front, 0)
  gl.uniform1i(U.back, 1)
  gl.enable(gl.DEPTH_TEST)
  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
  gl.frontFace(gl.CCW)
  const any = gl.getExtension('EXT_texture_filter_anisotropic'), tex = new Map()
  // how the bend is shared out along the page: most of it near the fold, the outer part stays stiffer
  const SHARE = Float32Array.from({ length: COLS + 1 }, (_, i) => 1 - (1 - i / COLS) ** 1.7 - .5)

  return {
    get ok() { return !lost },
    has: (id) => tex.has(id),
    ids: () => [...tex.keys()],
    load(id, pic) {
      const t = gl.createTexture()
      gl.bindTexture(gl.TEXTURE_2D, t)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, pic)
      gl.generateMipmap(gl.TEXTURE_2D)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      if (any) gl.texParameterf(gl.TEXTURE_2D, any.TEXTURE_MAX_ANISOTROPY_EXT, 8)
      tex.set(id, t)
    },
    drop(id) { gl.deleteTexture(tex.get(id)); tex.delete(id) },
    start(w, h, k) {
      const W = Math.round(w * k), H = Math.round(h * k)
      if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H }
      gl.viewport(0, 0, W, H)
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
      gl.uniform2f(U.size, w, h)
    },
    camera(m, x, y, z) { gl.uniformMatrix4fv(U.M, false, m); gl.uniform3f(U.cam, x, y, z) },
    // x: where the fold is. p: 0 lies right, 1 lies left. bend: degrees the free edge is ahead (+) or behind (-).
    // seen: how solid it is.
    // lean: how far the bottom corner is ahead of the top one.
    sheet({ a, b, x, z, w, h, p, bend, lean, seen = 1 }) {
      const lift = Math.sin(p * Math.PI), step = w / COLS, R = Math.PI / 180
      for (let r = 0, k = 0; r <= ROWS; r++) {
        const v = r / ROWS, q = Math.min(1, Math.max(0, p + lean * (v - .5) * lift)), base = 180 * q, bow = bend * lift
        let X = x, Z = z, was = 0
        for (let c = 0; c <= COLS; c++, k += 6) {
          const t = Math.min(180, Math.max(0, base + bow * SHARE[c])) * R
          if (c) { const mid = (t + was) / 2; X += Math.cos(mid) * step; Z += Math.sin(mid) * step }
          was = t
          data[k] = X; data[k + 1] = v * h; data[k + 2] = Z; data[k + 5] = t
        }
      }
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, data)
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex.get(a) || null)
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tex.get(b) || null)
      gl.uniform2f(U.has, tex.has(a) ? 1 : 0, tex.has(b) ? 1 : 0)
      gl.uniform2f(U.page, w, h)
      gl.uniform1f(U.seen, seen)
      gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0)
    },
  }
}
