// THE FOREST: thousands of trees in a few draws. All trees lie sorted by cells of 32 m. When the camera has moved, the cells in view are written into one list per model: near trees and far trees.
// The wind is one function of place and time for everything that grows, so a gust travels over the land and you can see it coming.
import * as THREE from 'three'
import * as K from './route.js'
export const wind = { time: { value: 0 }, dir: { value: new THREE.Vector3(0.86, -0.5, 1) } }
export const GUST = `
uniform float uTime; uniform vec3 uWind;
float gust(vec2 w){ vec2 d = normalize(uWind.xy); float u = dot(w, d), v = dot(w, vec2(-d.y, d.x)), a = sin((u - 11.*uTime)/34. + 1.7*sin(v/61. + uTime*.05)), b = sin((u - 14.*uTime)/15. + 1.3*sin(v/37. + 2.) + .7), c = sin((u*.9 + v*.3 - 9.*uTime)/7.3 + 2.1*sin(v/23.)); return smoothstep(.34, .84, .5 + .27*a + .14*b + .07*c); }`

// a conifer: rings of drooping branches. Every triangle knows how high it stands and how far out, the wind needs both
function tree(layers, sides, seed) {
  const P = [],
    N = [],
    C = [],
    rnd = () => {
      seed = (Math.imul(seed ^ (seed >>> 15), 2246822519) + 0x9e3779b9) | 0
      return (seed >>> 0) / 4294967296
    }
  const tri = (a, b, c, na, nb, nc, col) => {
    P.push(...a, ...b, ...c)
    N.push(...na, ...nb, ...nc)
    for (let i = 0; i < 3; i++) C.push(...col[i])
  }
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * 6.283,
      b = ((i + 1) / 5) * 6.283,
      p = (q, r, y) => [Math.cos(q) * r, y, Math.sin(q) * r],
      n = (q) => [Math.cos(q), 0.1, Math.sin(q)],
      w = [0.09, 0.055, 0.035]
    tri(p(a, 0.16, -1), p(a, 0.05, 5), p(b, 0.16, -1), n(a), n(a), n(b), [w, w, w])
    tri(p(b, 0.16, -1), p(a, 0.05, 5), p(b, 0.05, 5), n(b), n(a), n(b), [w, w, w])
  }
  for (let l = 0; l < layers; l++) {
    const k = l / layers,
      y = 1.1 + 5.6 * k,
      r = 1.75 * (1 - k) ** 0.85 + 0.22,
      top = y + 0.55 + 5.6 / layers,
      turn = rnd() * 6.283
    for (let i = 0; i < sides; i++) {
      const a = turn + (i / sides) * 6.283,
        b = turn + ((i + 1) / sides) * 6.283,
        m = (a + b) / 2,
        R = r * (0.62 + 0.6 * rnd()),
        e = (q, s, h) => [Math.cos(q) * s, h, Math.sin(q) * s],
        n = (q) => {
          const L = Math.hypot(1, 0.75)
          return [Math.cos(q) / L, 0.75 / L, Math.sin(q) / L]
        },
        g = 0.75 + 0.5 * rnd(),
        inner = [0.016 * g, 0.024 * g, 0.01 * g],
        tip = [0.06 * g, 0.075 * g, 0.022 * g]
      tri(e(a, r * 0.55, y + 0.35), [0, top, 0], e(m, R, y - 0.28 * rnd()), n(a), [0, 1, 0], n(m), [
        inner,
        tip,
        tip,
      ])
      tri(e(m, R, y - 0.28 * rnd()), [0, top, 0], e(b, r * 0.55, y + 0.35), n(m), [0, 1, 0], n(b), [
        tip,
        tip,
        inner,
      ])
    }
  }
  const g = new THREE.InstancedBufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3))
  g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3))
  g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3))
  return g
}
// own instancing inside a three.js material: light, shadows and fog keep working
const grow = (m, depth) => {
  m.onBeforeCompile = (s) => {
    s.uniforms.uTime = wind.time
    s.uniforms.uWind = wind.dir
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>\nin vec4 iA; in vec2 iB;${GUST}`)
      .replace(
        '#include <beginnormal_vertex>',
        'float cy = cos(iB.x), sy = sin(iB.x); mat3 Ry = mat3(cy,0.,-sy, 0.,1.,0., sy,0.,cy); vec3 objectNormal = Ry * normal;',
      )
      .replace(
        '#include <begin_vertex>',
        `
      ${depth ? 'float cy = cos(iB.x), sy = sin(iB.x); mat3 Ry = mat3(cy,0.,-sy, 0.,1.,0., sy,0.,cy);' : ''}      // the depth material of three.js skips the normals, so it needs its own turn
      vec3 q = Ry * position * iA.w; float hh = max(0., position.y) / 7.5, g = gust(iA.xz) * uWind.z; vec2 e = normalize(uWind.xy);
      q.xz += e * iA.w * hh * hh * (.05 + .5 * g) * (1. + .5 * sin(uTime * 2.1 + iB.x * 40.));                          // the whole tree
      q.y += length(position.xz) * (.02 + .09 * g) * sin(uTime * 5. + iB.x * 90. + position.y * 3.);                       // its branches
      vec3 transformed = q + iA.xyz;`,
      )
      .replace(
        '#include <color_vertex>',
        '#include <color_vertex>\nvColor.rgb *= mix(vec3(.75,.95,.95), vec3(1.7,1.05,.55), iB.y * iB.y);',
      )
    // light through the needles: looking towards the sun they glow
    s.fragmentShader = s.fragmentShader.replace(
      '#include <opaque_fragment>',
      `
    #if NUM_DIR_LIGHTS > 0
      float back = pow(max(0., dot(normalize(-vViewPosition), directionalLights[0].direction)), 3.);
      outgoingLight += diffuseColor.rgb * vec3(1., .72, .30) * back * 2.4 * smoothstep(.0, .012, diffuseColor.g - diffuseColor.r);
    #endif
    #include <opaque_fragment>`,
    )
  }
  return m
}

export function forest(scene, count = 9000) {
  const cells = new Map(),
    rnd = (() => {
      let s = 7
      return () => {
        s = (Math.imul(s ^ (s >>> 15), 2246822519) + 0x9e3779b9) | 0
        return (s >>> 0) / 4294967296
      }
    })()
  let made = 0
  for (let i = 0; i < count * 4 && made < count; i++) {
    const p = K.at(rnd() * K.LEN, (rnd() - 0.5) * 2 * (6 + 190 * rnd())),
      l = K.locate(p.x, p.z)
    if (l.d < 5.5 + 2 * rnd() || K.noise(p.x / 40 + 9, p.z / 40) < 0.34) continue
    const key = Math.floor(p.x / 32) + ',' + Math.floor(p.z / 32)
    if (!cells.has(key)) cells.set(key, { t: [], c: new THREE.Vector3(), r: 32 })
    cells
      .get(key)
      .t.push([p.x, K.ground(p.x, p.z) - 0.3, p.z, 0.75 + 1.15 * rnd(), rnd() * 6.283, rnd()])
    made++
  }
  for (const c of cells.values()) {
    let x = 0,
      y = 0,
      z = 0
    for (const t of c.t) {
      x += t[0]
      y += t[1]
      z += t[2]
    }
    c.c.set(x / c.t.length, y / c.t.length + 5, z / c.t.length)
    c.n = Math.min(1e9, ...c.t.map((t) => t[1]))
  }
  const make = (geo, max, shadow) => {
    const A = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4).setUsage(
        THREE.DynamicDrawUsage,
      ),
      B = new THREE.InstancedBufferAttribute(new Float32Array(max * 2), 2).setUsage(
        THREE.DynamicDrawUsage,
      )
    geo.setAttribute('iA', A)
    geo.setAttribute('iB', B)
    geo.instanceCount = 0
    const m = new THREE.Mesh(
      geo,
      grow(
        new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.85, side: THREE.DoubleSide }),
      ),
    )
    m.frustumCulled = false
    m.castShadow = m.receiveShadow = shadow
    if (shadow)
      m.customDepthMaterial = grow(
        new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }),
        true,
      )
    scene.add(m)
    return { m, A, B, n: 0, max }
  }
  const near = make(tree(15, 17, 3), 900, true),
    far = make(tree(5, 7, 5), count, false),
    fr = new THREE.Frustum(),
    M = new THREE.Matrix4(),
    last = new THREE.Vector3(1e9),
    dir = new THREE.Vector3(),
    was = new THREE.Vector3(),
    ball = new THREE.Sphere()
  const put = (o, t) => {
    if (o.n >= o.max) return
    const i = o.n++
    o.A.array.set([t[0], t[1], t[2], t[3]], i * 4)
    o.B.array.set([t[4], t[5]], i * 2)
  }
  return {
    trees: made,
    near: 70,
    update(cam, dt) {
      wind.time.value += dt
      cam.getWorldDirection(dir)
      if (last.distanceTo(cam.position) < 4 && dir.dot(was) > 0.995) return // nothing new to see: keep the list
      last.copy(cam.position)
      was.copy(dir)
      near.n = far.n = 0
      fr.setFromProjectionMatrix(M.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse))
      for (const c of cells.values()) {
        const d = c.c.distanceTo(cam.position)
        ball.center.copy(c.c)
        ball.radius = c.r + 6
        if (d > this.near && !fr.intersectsSphere(ball)) continue // trees close behind the camera stay: their shadows are in the picture
        for (const t of c.t)
          put(Math.hypot(t[0] - cam.position.x, t[2] - cam.position.z) < this.near ? near : far, t)
      }
      for (const o of [near, far]) {
        o.m.geometry.instanceCount = o.n
        for (const a of [o.A, o.B]) {
          a.clearUpdateRanges()
          a.addUpdateRange(0, o.n * a.itemSize)
          a.needsUpdate = true
        }
      }
    },
  }
}
