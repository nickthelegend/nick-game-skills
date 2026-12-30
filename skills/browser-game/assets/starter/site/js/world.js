// THE WORLD of the starter: sun, sky, ground, trail, rider. Replace one part at a time, the game keeps running.
import * as THREE from 'three'
import * as K from './route.js'
export const SUN = new THREE.Vector3(-0.52, 0.36, -0.77).normalize() // low, ahead and to the left: long shadows, trees lit from behind

export function light(scene) {
  const sun = new THREE.DirectionalLight(0xffcf9a, 8.5),
    sky = new THREE.HemisphereLight(0x8fb8ff, 0x6a5a40, 3.1),
    c = sun.shadow.camera
  sun.castShadow = true
  sun.shadow.mapSize.set(2048, 2048)
  sun.shadow.normalBias = 0.06
  sun.shadow.bias = -0.0004
  c.left = c.bottom = -55
  c.right = c.top = 55
  c.near = 1
  c.far = 420
  scene.add(sun, sun.target, sky)
  scene.fog = new THREE.FogExp2(0xd8c3a4, 0.0024)
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(4000, 48, 24),
    new THREE.ShaderMaterial({
      side: THREE.BackSide,
      depthWrite: false,
      fog: false,
      uniforms: { uS: { value: SUN } },
      vertexShader:
        'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);}',
      fragmentShader:
        'varying vec3 d;uniform vec3 uS;void main(){vec3 v=normalize(d);float y=max(v.y,0.),m=max(dot(v,uS),0.);vec3 c=mix(vec3(1.05,.80,.52),vec3(.62,.80,.98),smoothstep(0.,.16,y));c=mix(c,vec3(.05,.24,.85),smoothstep(.06,.75,y));c+=vec3(1.,.55,.22)*pow(m,9.)*.9+vec3(1.,.74,.42)*pow(m,160.)*2.+vec3(1.,.85,.6)*smoothstep(.99988,.99994,m)*60.;c=mix(c,vec3(.69,.55,.37),1.-smoothstep(-.03,.05,v.y));gl_FragColor=vec4(c,1.);}',
    }),
  )
  dome.frustumCulled = false
  dome.renderOrder = -1
  scene.add(dome)
  const x = new THREE.Vector3().crossVectors(new THREE.Vector3(0, 1, 0), SUN).normalize(),
    y = new THREE.Vector3().crossVectors(SUN, x),
    p = new THREE.Vector3()
  // the shadow map follows you in whole texels, otherwise every edge of a shadow crawls while you move
  return {
    follow(at, ahead) {
      p.copy(at).addScaledVector(ahead, 34)
      const step = 110 / sun.shadow.mapSize.x,
        a = Math.round(p.dot(x) / step) * step,
        b = Math.round(p.dot(y) / step) * step,
        c = p.dot(SUN)
      sun.target.position
        .set(0, 0, 0)
        .addScaledVector(x, a)
        .addScaledVector(y, b)
        .addScaledVector(SUN, c)
      sun.position.copy(sun.target.position).addScaledVector(SUN, 210)
    },
  }
}
// grain, stones and stains from noise in the shader: sharp under the wheels at any distance, no picture to download. It fades out before it gets smaller than a pixel
const surface = (m, code) => {
  m.customProgramCacheKey = () => code
  m.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vW;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvW = transformed;')
    s.fragmentShader = s.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
    varying vec3 vW; float hh_(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
    float nn(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(hh_(i), hh_(i+vec2(1,0)), f.x), mix(hh_(i+vec2(0,1)), hh_(i+vec2(1,1)), f.x), f.y); }
    float seen(float size){ return 1. - smoothstep(.3, .9, max(length(dFdx(vW)), length(dFdy(vW))) / size); }                 // 1 = big enough to see, 0 = smaller than a pixel
    float hgt = 0.;
    vec3 bump(vec3 N, float h){ vec3 a = dFdx(-vViewPosition), b = dFdy(-vViewPosition); vec3 r = cross(b, N), t = cross(N, a); float d = dot(a, r); return normalize(abs(d) * N - sign(d) * (dFdx(h) * r + dFdy(h) * t)); }`,
      )
      .replace('#include <color_fragment>', `#include <color_fragment>\n${code}`)
      .replace(
        '#include <normal_fragment_maps>',
        '#include <normal_fragment_maps>\nnormal = bump(normal, hgt);',
      )
  }
  return m
}

export function ground(scene) {
  // pieces of 50 m along the way, so what is behind you is not drawn. t runs outwards in growing steps: fine near the wheels, coarse far away
  const T = []
  for (let i = 0; i <= 26; i++) {
    const k = i / 26
    T.push(2.05 + 2 * k + 260 * k ** 3.2)
  }
  const row = [...T.map((t) => -t).reverse(), ...T],
    N = row.length
  const land = surface(
    new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.95 }),
    `
    float a = nn(vW.xz * 1.7), b = nn(vW.xz * 7.), c = nn(vW.xz * 31.), e = nn(vW.xz * 130.); diffuseColor.rgb *= .55 + .5 * a + .35 * b * seen(.14) + .4 * (c - .4) * seen(.03) + .3 * (e - .5) * seen(.008);
    diffuseColor.rgb *= 1. + .6 * (nn(vW.xz * vec2(300., 90.)) - .5) * seen(.0035);
    hgt = .035 * b * seen(.14) + .010 * c * seen(.03) + .002 * e * seen(.008);`,
  )
  const dirt = surface(
    new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9 }),
    `
    float a = nn(vW.xz * .9), b = nn(vW.xz * 6.), c = nn(vW.xz * 26.), e = nn(vW.xz * 120.), st = smoothstep(.70, .78, c); diffuseColor.rgb *= .62 + .35 * a + .25 * b + .35 * (e - .5) * seen(.009); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.21, .19, .165) * (.7 + .6 * b), st * seen(.04));
    diffuseColor.rgb *= 1. + .5 * (nn(vW.xz * 330.) - .5) * seen(.0032);
    hgt = .008 * b * seen(.17) + .003 * c * seen(.04) + .0004 * e * seen(.009);`,
  )
  const strip = (s0, s1, ds, cols, y, colour, mat) => {
    const n = Math.round((s1 - s0) / ds) + 1,
      w = cols.length,
      P = new Float32Array(n * w * 3),
      C = new Float32Array(n * w * 3),
      I = []
    for (let i = 0; i < n; i++)
      for (let j = 0; j < w; j++) {
        const s = Math.min(s0 + i * ds, K.LEN),
          p = K.at(s, cols[j]),
          k = (i * w + j) * 3
        P[k] = p.x
        P[k + 2] = p.z
        P[k + 1] = y(s, cols[j], p)
        C.set(colour(p.x, p.z, cols[j]), k)
      }
    for (let i = 0; i < n - 1; i++)
      for (let j = 0; j < w - 1; j++) {
        const a = i * w + j,
          b = a + w
        if (cols[j + 1] - cols[j] > 4.05 && Math.abs(cols[j]) < 2.1) continue
        I.push(a, a + 1, b, b, a + 1, b + 1)
      }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(P, 3))
    g.setAttribute('color', new THREE.BufferAttribute(C, 3))
    g.setIndex(I)
    g.computeVertexNormals()
    g.computeBoundingSphere()
    const m = new THREE.Mesh(g, mat)
    m.receiveShadow = true
    m.castShadow = Math.abs(cols[0]) < 5
    scene.add(m)
  }
  markers(scene)
  const grass = (x, z) => {
    const k = K.noise(x / 14, z / 14)
    return [0.085 + 0.1 * k, 0.082 + 0.045 * k, 0.03 + 0.012 * k]
  }
  for (let s = 0; s < K.LEN; s += 50)
    strip(s, Math.min(K.LEN, s + 50), 2.5, row, (q, t, p) => K.ground(p.x, p.z), grass, land)
  const cut = [0, ...K.GAPS.flatMap((g) => [g.a, g.b]), K.LEN]
  for (let i = 0; i < cut.length; i += 2)
    for (let s = cut[i]; s < cut[i + 1]; s += 50)
      strip(
        s,
        Math.min(cut[i + 1], s + 50),
        0.5,
        [-2.5, -2.2, -1.5, 0, 1.5, 2.2, 2.5],
        (q, t) => K.axisY(q) + (Math.abs(t) > 2.3 ? -0.35 : 0.01),
        (x, z, t) => (Math.abs(t) > 2 ? grass(x, z) : [0.21, 0.15, 0.095]),
        dirt,
      ) // the edge of the trail runs into the grass
}
// Place pennants at the exact takeoff and a narrow banner above the timing line.
function markers(scene) {
  const gold = new THREE.MeshStandardMaterial({ color: 0xffad21, emissive: 0x5a2804 })
  const ink = new THREE.MeshStandardMaterial({ color: 0x191f22 })
  const box = new THREE.BoxGeometry()
  function beam(material, s, offset, height, w, h, depth) {
    const a = K.at(s, offset)
    const beam = new THREE.Mesh(box, material)
    beam.position.set(a.x, a.y + height, a.z)
    beam.rotation.y = -a.h
    beam.scale.set(w, h, depth)
    beam.castShadow = true
    scene.add(beam)
  }
  for (const g of K.GAPS)
    for (const side of [-1, 1]) {
      beam(ink, g.a - 0.5, side * 2.3, 0.64, 0.065, 1.8, 0.065)
      beam(gold, g.a - 0.5, side * 2.55, 1.26, 0.56, 0.45, 0.045)
    }
  for (const side of [-1, 1]) beam(ink, K.FINISH, side * 2.7, 1.65, 0.18, 3.8, 0.18)
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 128
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#ffb321'
  ctx.fillRect(0, 0, 1024, 128)
  ctx.fillStyle = '#161e1c'
  ctx.textAlign = 'center'
  ctx.font = 'italic 900 92px system-ui'
  ctx.fillText('FINISH', 512, 96)
  for (let i = 0; i < 16; i++)
    for (let j = 0; j < 4; j++)
      if ((i + j) % 2 === 0) ctx.fillRect((i % 8) * 32 + (i >= 8 ? 768 : 0), j * 32, 32, 32)
  const map = new THREE.CanvasTexture(canvas)
  map.colorSpace = THREE.SRGBColorSpace
  beam(new THREE.MeshBasicMaterial({ map }), K.FINISH, 0, 3.12, 5.7, 0.72, 0.07)
}

// A simple rider: enough to judge movement. origin on the ground between the wheels, -z is forward
export function rider(scene) {
  const g = new THREE.Group(),
    M = (c, r = 0.6, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m }),
    add = (geo, mat, x, y, z, rx = 0, rz = 0) => {
      const o = new THREE.Mesh(geo, mat)
      o.position.set(x, y, z)
      o.rotation.set(rx, 0, rz)
      o.castShadow = true
      g.add(o)
      return o
    }
  const black = M(0x17181a),
    red = M(0xe13a16, 0.35, 0.2),
    cloth = M(0xff6934, 0.9),
    trousers = M(0x233047, 0.95),
    wheel = new THREE.TorusGeometry(0.33, 0.04, 10, 36).rotateY(Math.PI / 2),
    hub = new THREE.CylinderGeometry(0.012, 0.012, 0.62, 5)
  const wheels = [-0.62, 0.62].map((z) => {
    const w = add(wheel, black, 0, 0.37, z)
    for (let i = 0; i < 6; i++) {
      const s = new THREE.Mesh(hub, M(0x9aa0a4, 0.4, 0.8))
      s.rotation.x = (i * Math.PI) / 6
      w.add(s)
    }
    return w
  })
  const bar = (a, b, r, m) => {
      const v = new THREE.Vector3().subVectors(b, a),
        o = add(new THREE.CapsuleGeometry(r, v.length(), 4, 10), m, 0, 0, 0)
      o.position.copy(a).addScaledVector(v, 0.5)
      o.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize())
      return o
    },
    V = (x, y, z) => new THREE.Vector3(x, y, z)
  bar(V(0, 0.37, -0.62), V(0, 0.98, -0.36), 0.03, black)
  bar(V(0, 0.88, -0.36), V(0, 0.36, 0.16), 0.035, red)
  bar(V(0, 0.36, 0.16), V(0, 0.78, 0.32), 0.028, red)
  bar(V(0, 0.82, -0.34), V(0, 0.72, 0.28), 0.026, red)
  bar(V(0, 0.37, 0.62), V(0, 0.72, 0.28), 0.02, red)
  bar(V(-0.36, 1.02, -0.36), V(0.36, 1.02, -0.36), 0.016, black)
  const shell = M(0xf7edd6),
    stripe = M(0xffc42e)
  const oval = (x, y, z, w, h, d, mat) =>
    add(new THREE.SphereGeometry(1, 16, 10), mat, x, y, z).scale.set(w, h, d)
  // Seat and chain stays
  oval(0, 0.87, 0.27, 0.09, 0.04, 0.16, black)
  for (const side of [-1, 1]) bar(V(side * 0.055, 0.37, 0.62), V(side * 0.055, 0.36, 0.16), 0.016, black)
  const body = [
    bar(V(0, 1, 0.3), V(0, 1.4, -0.08), 0.164, cloth),
    bar(V(-0.145, 1.4, -0.06), V(0.145, 1.4, -0.06), 0.095, cloth),
    bar(V(0, 1.46, -0.11), V(0, 1.56, -0.16), 0.08, black),
  ]
  const kit = (material, x, y, z, w, h, d, angle = 0) => {
    const part = add(new THREE.SphereGeometry(1, 20, 12), material, x, y, z, angle)
    part.scale.set(w, h, d)
    body.push(part)
  }
  kit(black, 0, 1.6, -0.19, 0.138, 0.138, 0.15)
  kit(shell, 0, 1.657, -0.19, 0.15, 0.122, 0.178, -0.17)
  kit(red, 0, 1.674, -0.19, 0.046, 0.117, 0.179, -0.17)
  kit(black, 0, 1.648, -0.347, 0.145, 0.015, 0.088, 0.18)
  kit(trousers, 0, 1.305, 0.218, 0.151, 0.255, 0.09, -0.72)
  kit(black, 0, 1.31, 0.252, 0.119, 0.198, 0.083, -0.72)
  kit(stripe, 0, 1.32, 0.329, 0.094, 0.022, 0.016, -0.72)
  kit(trousers, 0, 1, 0.255, 0.185, 0.123, 0.146)
  const up = V(0, 1, 0),
    delta = V(0, 0, 0)
  function position(part, a, b) {
    delta.subVectors(b, a)
    part.position.copy(a).addScaledVector(delta, 0.5)
    part.scale.y = delta.length()
    part.quaternion.setFromUnitVectors(up, delta.normalize())
  }
  const segment = (r, m) => add(new THREE.CylinderGeometry(r, r, 0.999, 10), m, 0, 0, 0)
  const limbs = [-1, 1].map((side) => {
    const hand = V(side * 0.335, 1.02, -0.36),
      elbow = V(side * 0.32, 1.17, -0.13),
      shoulder = V(side * 0.17, 1.39, -0.06)
    const hip = V(side * 0.105, 1, 0.25),
      foot = V(side * 0.135, 0.35, 0.13),
      knee = V(side * 0.16, 0.68, 0)
    const sleeve = segment(0.063, cloth),
      arm = segment(0.046, black),
      thigh = segment(0.083, trousers),
      shin = segment(0.055, black)
    const cap = add(new THREE.SphereGeometry(0.072, 12, 8), trousers, 0, 0, 0)
    const boot = add(new THREE.BoxGeometry(0.1, 0.07, 0.21), shell, 0, 0, 0)
    oval(hand.x, hand.y, hand.z, 0.061, 0.051, 0.059, black)
    return (phase, compression) => {
      hip.y = 1 - compression
      shoulder.y = 1.39 - compression
      elbow.y = 1.17 - compression * 0.42
      foot.y = 0.36 + 0.13 * side * Math.sin(phase)
      foot.z = 0.16 + 0.13 * side * Math.cos(phase)
      const dy = foot.y - hip.y,
        dz = foot.z - hip.z,
        length = Math.hypot(dy, dz)
      const reach = Math.sqrt(Math.max(0, 0.421 ** 2 - length ** 2 / 4)) / length
      knee.y = (foot.y + hip.y) / 2 - dz * reach
      knee.z = (foot.z + hip.z) / 2 + dy * reach
      position(sleeve, shoulder, elbow)
      position(arm, elbow, hand)
      position(thigh, hip, knee)
      position(shin, knee, foot)
      cap.position.copy(knee)
      boot.position.copy(foot)
    }
  })
  const home = body.map((o) => o.position.y)
  scene.add(g)
  const qa = new THREE.Quaternion(),
    qb = new THREE.Quaternion(),
    X = V(1, 0, 0),
    Y = V(0, 1, 0),
    Zz = V(0, 0, 1)
  return {
    root: g,
    pose(r) {
      g.position.set(r.x, r.y, r.z)
      g.quaternion
        .setFromAxisAngle(Y, -r.h)
        .multiply(qb.setFromAxisAngle(X, r.pitch))
        .multiply(qa.setFromAxisAngle(Zz, -r.lean))
      body.forEach((o, i) => {
        o.position.y = home[i] - 0.16 * r.crouch
      })
      for (const pose of limbs) pose(r.crank, 0.16 * r.crouch)
      for (const w of wheels) w.rotation.x = -r.wheel
    },
  }
}
