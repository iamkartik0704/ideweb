import {
  AmbientLight, BoxGeometry, BufferGeometry, DirectionalLight, Group, LineBasicMaterial, LineSegments,
  Mesh, MeshStandardMaterial, OrthographicCamera, Scene, Vector3, WebGLRenderer,
} from 'three'

const steps = [10, 12, 15, 20]

export default function renderTraceStage(host, activeIndex) {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6))
  renderer.domElement.setAttribute('aria-hidden', 'true')
  host.append(renderer.domElement)

  const scene = new Scene()
  const camera = new OrthographicCamera(-6, 6, 4.5, -4.5, 0.1, 40)
  scene.add(new AmbientLight(0xb7d0e5, 2.3))
  const key = new DirectionalLight(0xffe7bd, 3.2)
  key.position.set(-4, 8, 6)
  scene.add(key)
  const rim = new DirectionalLight(0x8db5dc, 1.55)
  rim.position.set(5, 3, -5)
  scene.add(rim)

  const rail = new Group()
  rail.rotation.set(-0.44, -0.28, 0)
  scene.add(rail)

  const base = new Mesh(new BoxGeometry(9.2, 0.22, 2.45), new MeshStandardMaterial({ color: 0x273b4f, metalness: 0.24, roughness: 0.48 }))
  base.position.y = -0.45
  rail.add(base)

  const gridPoints = []
  for (let x = -4.2; x <= 4.2; x += 0.35) gridPoints.push(new Vector3(x, -0.32, -1.02), new Vector3(x, -0.32, 1.02))
  for (let z = -0.85; z <= 0.86; z += 0.35) gridPoints.push(new Vector3(-4.2, -0.32, z), new Vector3(4.2, -0.32, z))
  rail.add(new LineSegments(new BufferGeometry().setFromPoints(gridPoints), new LineBasicMaterial({ color: 0xaac1d8, transparent: true, opacity: 0.18 })))

  const blocks = steps.map((line, index) => {
    const group = new Group()
    group.position.set(-3.15 + index * 2.1, 0.02, 0)
    const tile = new Mesh(new BoxGeometry(1.55, 0.55, 1.15), new MeshStandardMaterial({ color: 0x415a73, metalness: 0.3, roughness: 0.4 }))
    const cap = new Mesh(new BoxGeometry(1.3, 0.12, 0.9), new MeshStandardMaterial({ color: 0x7896b0, metalness: 0.16, roughness: 0.32 }))
    cap.position.y = 0.36
    const pin = new Mesh(new BoxGeometry(0.7, 0.04, 0.12), new MeshStandardMaterial({ color: 0x9db7cf, emissive: 0x1b2f43, emissiveIntensity: 0.7 }))
    pin.position.set(0, 0.44, 0.08)
    group.add(tile, cap, pin)
    rail.add(group)
    return { group, tile, cap, pin, line }
  })

  let selected = activeIndex
  let frame = 0
  let width = 0
  let height = 0
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches

  function draw() {
    frame = 0
    if (!width || !height) return
    let moving = false
    blocks.forEach((block, index) => {
      const target = index === selected ? 0.44 : 0.02
      block.group.position.y += (target - block.group.position.y) * (reduced ? 1 : 0.18)
      const color = index === selected ? 0xbc7e3d : index < selected ? 0x527998 : 0x415a73
      const capColor = index === selected ? 0xffcf83 : index < selected ? 0xa2c6df : 0x7896b0
      block.tile.material.color.setHex(color)
      block.cap.material.color.setHex(capColor)
      block.pin.material.color.setHex(index === selected ? 0xf1c37d : 0x9db7cf)
      moving ||= Math.abs(target - block.group.position.y) > 0.002
    })
    renderer.render(scene, camera)
    if (moving) frame = requestAnimationFrame(draw)
  }

  function resize() {
    width = host.clientWidth
    height = host.clientHeight
    if (!width || !height) return
    const aspect = width / height
    const vertical = Math.max(5.8, 8 / aspect)
    camera.left = -vertical * aspect / 2
    camera.right = vertical * aspect / 2
    camera.top = vertical / 2
    camera.bottom = -vertical / 2
    camera.updateProjectionMatrix()
    renderer.setSize(width, height, false)
    draw()
  }

  function select(index) {
    selected = index
    if (!frame) frame = requestAnimationFrame(draw)
  }

  const observer = new ResizeObserver(resize)
  observer.observe(host)
  resize()
  select(selected)

  return {
    select,
    dispose() {
      cancelAnimationFrame(frame)
      observer.disconnect()
      scene.traverse((object) => {
        object.geometry?.dispose?.()
        if (Array.isArray(object.material)) object.material.forEach((material) => material.dispose())
        else object.material?.dispose?.()
      })
      renderer.dispose()
      renderer.domElement.remove()
    },
  }
}
