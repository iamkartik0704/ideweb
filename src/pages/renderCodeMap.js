import {
  AmbientLight, BoxGeometry, BufferGeometry, CatmullRomCurve3, Color, DirectionalLight,
  ExtrudeGeometry, Group, LineBasicMaterial, LineSegments, Mesh, MeshBasicMaterial,
  MeshStandardMaterial, OrthographicCamera, Scene, Shape, TubeGeometry, Vector3, WebGLRenderer,
} from 'three'
import { byId, edges, files } from './codeMapData'

function slab(width, depth, height, bevel) {
  const shape = new Shape()
  shape.moveTo(-width / 2 + bevel, -depth / 2 + bevel)
  shape.lineTo(width / 2 - bevel, -depth / 2 + bevel)
  shape.lineTo(width / 2 - bevel, depth / 2 - bevel)
  shape.lineTo(-width / 2 + bevel, depth / 2 - bevel)
  shape.closePath()
  const geometry = new ExtrudeGeometry(shape, {
    depth: height, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 2, steps: 1,
  })
  geometry.rotateX(-Math.PI / 2)
  return geometry
}

export default function renderCodeMap(host, labels, activeId, onUnavailable) {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75))
  renderer.domElement.setAttribute('aria-hidden', 'true')
  host.append(renderer.domElement)

  const scene = new Scene()
  const camera = new OrthographicCamera(-5, 5, 5, -5, 0.1, 60)
  const board = new Group()
  scene.add(board, new AmbientLight(0xc0d4e9, 2.1))
  const light = new DirectionalLight(0xffedcf, 3.65)
  light.position.set(-5, 9, 4)
  scene.add(light)

  const rim = new DirectionalLight(0xa9cbe9, 1.45)
  rim.position.set(5, 3, -6)
  scene.add(rim)

  const foundation = new Mesh(slab(8.12, 6.92, 0.13, 0.11), new MeshStandardMaterial({
    color: 0x1b2838, metalness: 0.25, roughness: 0.4,
  }))
  foundation.position.y = -0.57
  board.add(foundation)

  const base = new Mesh(slab(8, 6.8, 0.25, 0.12), new MeshStandardMaterial({
    color: 0x34485c, metalness: 0.23, roughness: 0.52,
  }))
  base.position.y = -0.37
  board.add(base)

  const gridPoints = []
  for (let x = -3.75; x <= 3.76; x += 0.25) {
    gridPoints.push(new Vector3(x, 0.008, -3.13), new Vector3(x, 0.008, 3.13))
  }
  for (let z = -3; z <= 3.01; z += 0.25) {
    gridPoints.push(new Vector3(-3.75, 0.008, z), new Vector3(3.75, 0.008, z))
  }
  const grid = new LineSegments(new BufferGeometry().setFromPoints(gridPoints), new LineBasicMaterial({
    color: 0x9eb4ce, transparent: true, opacity: 0.21,
  }))
  board.add(grid)

  const terminalGeometry = new BoxGeometry(0.19, 0.045, 0.19)
  const terminalMaterial = new MeshStandardMaterial({ color: 0x8898ab, metalness: 0.65, roughness: 0.35 })
  for (const x of [-3.62, 3.62]) {
    for (const z of [-2.98, 2.98]) {
      const terminal = new Mesh(terminalGeometry, terminalMaterial)
      terminal.position.set(x, 0.025, z)
      board.add(terminal)
    }
  }

  const routes = edges.map(([from, to]) => {
    const [x, z] = byId[from].at
    const [tx, tz] = byId[to].at
    const path = new CatmullRomCurve3([
      new Vector3(x, 0.11, z),
      new Vector3(x + (tx - x) * 0.26, 0.055, z + (tz - z) * 0.18),
      new Vector3(tx - (tx - x) * 0.24, 0.055, tz - (tz - z) * 0.26),
      new Vector3(tx, 0.11, tz),
    ])
    const route = new Mesh(new TubeGeometry(path, 16, 0.024, 6), new MeshBasicMaterial())
    board.add(route)
    return { from, to, route }
  })

  const tileGeometry = slab(1.04, 0.85, 0.29, 0.075)
  const capGeometry = slab(0.87, 0.69, 0.115, 0.055)
  const contactGeometry = new BoxGeometry(0.11, 0.025, 0.09)
  const stripGeometry = new BoxGeometry(0.44, 0.023, 0.048)
  const indexGeometry = new BoxGeometry(0.18, 0.023, 0.048)
  const modules = files.map((file) => {
    const [x, z] = file.at
    const group = new Group()
    group.position.set(x, 0.06, z)
    const tile = new Mesh(tileGeometry, new MeshStandardMaterial({ roughness: 0.42, metalness: 0.26 }))
    const cap = new Mesh(capGeometry, new MeshStandardMaterial({ roughness: 0.3, metalness: 0.18 }))
    cap.position.y = 0.32
    const faceInk = new MeshBasicMaterial()
    const strip = new Mesh(stripGeometry, faceInk)
    const index = new Mesh(indexGeometry, faceInk)
    strip.position.set(-0.035, 0.496, -0.075)
    index.position.set(-0.165, 0.496, 0.07)
    group.add(tile, cap, strip, index)
    for (const contactX of [-0.36, -0.18, 0, 0.18, 0.36]) {
      const contact = new Mesh(contactGeometry, terminalMaterial)
      contact.position.set(contactX, 0.12, 0.44)
      group.add(contact)
    }
    board.add(group)
    return { file, group, tile, cap, faceInk }
  })

  const startAngle = -0.25
  const startElevation = 0.86
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  const idle = new Color(0x65788f)
  const engaged = new Color(0xf0ba62)
  let angle = motion.matches ? startAngle : startAngle - 0.16
  let elevation = motion.matches ? startElevation : startElevation + 0.15
  let nextAngle = startAngle
  let nextElevation = startElevation
  let selected = activeId
  let focusX = 0
  let focusZ = 0
  let frame = 0
  let width = 0
  let height = 0
  const screenPoint = new Vector3()

  function draw() {
    frame = 0
    if (!width || !height) return

    const step = motion.matches ? 1 : 0.23
    angle += (nextAngle - angle) * step
    elevation += (nextElevation - elevation) * step
    const [selectedX, selectedZ] = byId[selected].at
    const focusRatio = width < 470 ? 0.045 : 0.14
    const nextFocusX = selectedX * focusRatio
    const nextFocusZ = selectedZ * focusRatio
    focusX += (nextFocusX - focusX) * step
    focusZ += (nextFocusZ - focusZ) * step
    const distance = 14
    camera.position.set(
      focusX + Math.sin(angle) * Math.cos(elevation) * distance,
      Math.sin(elevation) * distance,
      focusZ + Math.cos(angle) * Math.cos(elevation) * distance,
    )
    camera.lookAt(focusX, -0.05, focusZ)
    let stillMoving = false
    for (const { file, group } of modules) {
      const targetHeight = file.id === selected ? 0.24 : 0.06
      group.position.y += (targetHeight - group.position.y) * step
      stillMoving ||= Math.abs(targetHeight - group.position.y) > 0.001
    }
    renderer.render(scene, camera)

    for (const { file, group } of modules) {
      const label = labels.current.get(file.id)
      if (!label) continue
      screenPoint.set(group.position.x, group.position.y + 0.56, group.position.z).project(camera)
      label.style.setProperty('--projected-x', `${(screenPoint.x * 0.5 + 0.5) * 100}%`)
      label.style.setProperty('--projected-y', `${(0.5 - screenPoint.y * 0.5) * 100}%`)
    }

    const cameraTravel = Math.abs(nextAngle - angle) + Math.abs(nextElevation - elevation)
      + Math.abs(nextFocusX - focusX) + Math.abs(nextFocusZ - focusZ)
    if (stillMoving || cameraTravel > 0.001) schedule()
  }

  function schedule() {
    if (!frame) frame = requestAnimationFrame(draw)
  }

  function select(id) {
    selected = id
    const adjacent = new Set([id])
    for (const { from, to, route } of routes) {
      const active = from === id || to === id
      route.material.color.copy(active ? engaged : idle)
      if (active) adjacent.add(from === id ? to : from)
    }
    for (const { file, tile, cap, faceInk } of modules) {
      const current = file.id === id
      const connected = adjacent.has(file.id)
      tile.material.color.setHex(current ? 0xbc7e3d : connected ? 0x577a9b : 0x384f65)
      cap.material.color.setHex(current ? 0xffcf83 : connected ? 0xa5c4db : 0x7995ad)
      faceInk.color.setHex(current ? 0x563817 : 0x22394e)
    }
    schedule()
  }

  function resize() {
    width = host.clientWidth
    height = host.clientHeight
    if (!width || !height) return
    const aspect = width / height
    const vertical = Math.max(6.8, 9.4 / aspect)
    camera.left = -vertical * aspect / 2
    camera.right = vertical * aspect / 2
    camera.top = vertical / 2
    camera.bottom = -vertical / 2
    camera.updateProjectionMatrix()
    renderer.setSize(width, height, false)
    schedule()
  }

  function orbit(horizontal, vertical = 0) {
    nextAngle = Math.min(0.74, Math.max(-0.74, nextAngle + horizontal))
    nextElevation = Math.min(1.16, Math.max(0.58, nextElevation + vertical))
    schedule()
  }

  function reset() {
    nextAngle = startAngle
    nextElevation = startElevation
    schedule()
  }

  const observer = new ResizeObserver(resize)
  observer.observe(host)
  renderer.domElement.addEventListener('webglcontextlost', onUnavailable)
  resize()
  select(selected)

  return {
    select, orbit, reset,
    dispose() {
      cancelAnimationFrame(frame)
      observer.disconnect()
      renderer.domElement.removeEventListener('webglcontextlost', onUnavailable)
      const geometries = new Set()
      const materials = new Set()
      scene.traverse((object) => {
        if (object.geometry) geometries.add(object.geometry)
        if (object.material) materials.add(object.material)
      })
      geometries.forEach((geometry) => geometry.dispose())
      materials.forEach((material) => material.dispose())
      renderer.dispose()
      renderer.domElement.remove()
      for (const label of labels.current.values()) {
        label.style.removeProperty('--projected-x')
        label.style.removeProperty('--projected-y')
      }
    },
  }
}
