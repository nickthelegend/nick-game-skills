import initJolt from 'jolt-physics'

const STATIC = 0, MOVING = 1
export const radius = 0.25

// Load the embedded WASM once. Creating a fresh world is separate from module startup.
export const J = await initJolt()

function createWorld() {
  const settings = new J.JoltSettings()
  const pairs = new J.ObjectLayerPairFilterTable(2)
  pairs.EnableCollision(STATIC, MOVING)
  pairs.EnableCollision(MOVING, MOVING)
  const layers = new J.BroadPhaseLayerInterfaceTable(2, 2)
  for (const index of [STATIC, MOVING]) {
    const layer = new J.BroadPhaseLayer(index)
    layers.MapObjectToBroadPhaseLayer(index, layer)
    J.destroy(layer)
  }
  settings.mObjectLayerPairFilter = pairs
  settings.mBroadPhaseLayerInterface = layers
  settings.mObjectVsBroadPhaseLayerFilter =
    new J.ObjectVsBroadPhaseLayerFilterTable(layers, 2, pairs, 2)
  const world = new J.JoltInterface(settings) // owns all three filters/tables
  J.destroy(settings)
  return world
}

// Dimensions in metres, +Y up. Both shapes are centred on their origins.
export function createDrop({ height = 4, vy = 0 } = {}) {
  if (!Number.isFinite(height) || height < radius || !Number.isFinite(vy)) {
    throw new RangeError('Expected a clear spawn and a finite initial velocity')
  }
  const world = createWorld()
  const bodies = world.GetPhysicsSystem().GetBodyInterface()
  const active = []
  let disposed = false

  function add(shape, y, layer) {
    const dynamic = layer === MOVING
    const p = new J.RVec3(0, y, 0)
    const q = new J.Quat(0, 0, 0, 1)
    const motion = dynamic ? J.EMotionType_Dynamic : J.EMotionType_Static
    const spec = new J.BodyCreationSettings(shape, p, q, motion, layer)
    J.destroy(p)
    J.destroy(q)
    if (dynamic) {
      const speed = new J.Vec3(0, vy, 0)
      spec.mLinearVelocity = speed
      spec.mMotionQuality = J.EMotionQuality_LinearCast
      spec.mLinearDamping = 0
      J.destroy(speed)
    }
    const body = bodies.CreateBody(spec)
    J.destroy(spec) // body retains the shape
    bodies.AddBody(body.GetID(), dynamic ? J.EActivation_Activate : J.EActivation_DontActivate)
    active.push(body)
    return body
  }

  const half = new J.Vec3(4, 0.05, 4)
  const slab = new J.BoxShape(half, 0.01)
  J.destroy(half)
  add(slab, -0.05, STATIC) // top at y = 0
  const ball = add(new J.SphereShape(radius), height, MOVING)

  function assertLive() {
    if (disposed) throw new Error('World disposed')
  }

  return {
    step(dt) {
      assertLive()
      world.Step(dt, 1)
    },
    sample() {
      assertLive()
      // Copy primitive values immediately. No borrowed handles escape the world.
      return { y: ball.GetPosition().GetY(), vy: ball.GetLinearVelocity().GetY() }
    },
    dispose() {
      if (disposed) return
      for (const body of active.reverse()) {
        const id = body.GetID()
        bodies.RemoveBody(id)
        bodies.DestroyBody(id)
      }
      J.destroy(world)
      disposed = true
    },
  }
}
