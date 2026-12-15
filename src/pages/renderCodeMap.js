import {
  AmbientLight, DirectionalLight, Group, LineCurve3, Mesh,
  MeshBasicMaterial, MeshStandardMaterial, OrthographicCamera, Raycaster, Scene, SphereGeometry,
  TubeGeometry, Vector2, Vector3, WebGLRenderer,
} from 'three'
import { edges, files } from './codeMapData'

export default function renderCodeMap(host, labels, activeId, onUnavailable) {
  const colors = getComputedStyle(host)
  const palette = {
    dark: colors.getPropertyValue('--raised').trim(),
    light: colors.getPropertyValue('--accent').trim(),
    active: colors.getPropertyValue('--signal').trim(),
    link: colors.getPropertyValue('--ground').trim(),
  }
  const renderer = new WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75))
  renderer.domElement.setAttribute('aria-hidden', 'true')
  host.append(renderer.domElement)

  const scene = new Scene()
  const graph = new Group()
  const camera = new OrthographicCamera(-6, 6, 4, -4, 0.1, 50)
  camera.position.set(0, 0, 16)
  const light = new DirectionalLight(0xfff3da, 2.5)
  light.position.set(-4, 7, 5)
  const rim = new DirectionalLight(palette.light, 1.8)
  rim.position.set(6, -3, -5)
  scene.add(graph, light, rim, new AmbientLight(0xf0f5e7, 1.55))

  const nodeGeometry = new SphereGeometry(1, 28, 20)
  const pulseGeometry = new SphereGeometry(0.067, 12, 8)
  const pulseMaterial = new MeshBasicMaterial({ color: palette.active })
  const nodes = new Map(files.map((file) => {
    const [x, y, z] = file.at
    const mesh = new Mesh(nodeGeometry, new MeshStandardMaterial({ roughness: 0.34, metalness: 0.26 }))
    const magnitude = file.id === 'app' ? 0.74 : 0.42
    mesh.position.set((x - 51) * 0.12, (53 - y) * 0.095, z)
    mesh.scale.setScalar(magnitude)
    mesh.userData.fileId = file.id
    graph.add(mesh)
    return [file.id, { mesh, magnitude }]
  }))

  const connections = edges.map(([from, to]) => {
    const start = nodes.get(from).mesh.position
    const end = nodes.get(to).mesh.position
    const path = new LineCurve3(start, end)
    const line = new Mesh(new TubeGeometry(path, 1, 0.012, 5), new MeshBasicMaterial({
      color: palette.link, transparent: true,
    }))
    const pulse = new Mesh(pulseGeometry, pulseMaterial)
    graph.add(line, pulse)
    return { from, to, start, end, line, pulse }
  })

  const motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  const projected = new Vector3()
  const ray = new Raycaster()
  const pointer = new Vector2()
  const pickTargets = Array.from(nodes.values(), ({ mesh }) => mesh)
  let horizontal = motion.matches ? 0 : -0.23
  let vertical = motion.matches ? 0 : 0.12
  let targetHorizontal = 0
  let targetVertical = 0
  let active = activeId
  let frame = 0
  let pulseStart = 0
  let width = 0
  let height = 0

  function schedule() {
    if (!frame) frame = requestAnimationFrame(draw)
  }

  function draw(now) {
    frame = 0
    if (!width || !height) return
    const ease = motion.matches ? 1 : 0.17
    horizontal += (targetHorizontal - horizontal) * ease
    vertical += (targetVertical - vertical) * ease
    graph.rotation.set(vertical, horizontal, 0)

    const travel = (now - pulseStart) / 730
    let transforming = false
    for (const [id, { mesh, magnitude }] of nodes) {
      const target = magnitude * (id === active ? 1.29 : 1)
      const scale = mesh.scale.x + (target - mesh.scale.x) * ease
      mesh.scale.setScalar(scale)
      transforming ||= Math.abs(target - scale) > 0.002
    }

    for (const connection of connections) {
      const { from, to, pulse, start, end } = connection
      pulse.visible = !motion.matches && travel < 1 && (from === active || to === active)
      if (pulse.visible) pulse.position.lerpVectors(start, end, travel)
    }

    renderer.render(scene, camera)
    for (const [id, { mesh }] of nodes) {
      const label = labels.current.get(id)
      if (!label) continue
      mesh.localToWorld(projected.set(0, 0.98, 0)).project(camera)
      label.style.setProperty('--projected-x', `${(projected.x * 0.5 + 0.5) * 100}%`)
      label.style.setProperty('--projected-y', `${(0.5 - projected.y * 0.5) * 100}%`)
    }

    if (transforming || Math.abs(targetHorizontal - horizontal) + Math.abs(targetVertical - vertical) > 0.002
      || (!motion.matches && travel < 1)) schedule()
  }

  function select(id) {
    active = id
    pulseStart = performance.now()
    const neighbors = new Set()
    for (const { from, to, line } of connections) {
      const linked = from === id || to === id
      if (linked) neighbors.add(from === id ? to : from)
      line.material.opacity = linked ? 1 : 0.42
    }
    for (const [node, { mesh }] of nodes) {
      mesh.material.color.set(node === id ? palette.active : neighbors.has(node) ? palette.light : palette.dark)
    }
    schedule()
  }

  function resize() {
    width = host.clientWidth
    height = host.clientHeight
    if (!width || !height) return
    const aspect = width / height
    const viewHeight = Math.max(9.25, 11.7 / aspect)
    camera.left = -viewHeight * aspect / 2
    camera.right = viewHeight * aspect / 2
    camera.top = viewHeight / 2
    camera.bottom = -viewHeight / 2
    camera.updateProjectionMatrix()
    renderer.setSize(width, height, false)
    schedule()
  }

  const observer = new ResizeObserver(resize)
  observer.observe(host)
  renderer.domElement.addEventListener('webglcontextlost', onUnavailable)
  resize()
  select(active)

  return {
    select,
    pick(clientX, clientY) {
      const bounds = host.getBoundingClientRect()
      pointer.set(
        ((clientX - bounds.left) / bounds.width) * 2 - 1,
        1 - ((clientY - bounds.top) / bounds.height) * 2,
      )
      ray.setFromCamera(pointer, camera)
      return ray.intersectObjects(pickTargets, false)[0]?.object.userData.fileId
    },
    orbit(x, y = 0) {
      targetHorizontal = Math.max(-0.67, Math.min(0.67, targetHorizontal + x))
      targetVertical = Math.max(-0.45, Math.min(0.45, targetVertical + y))
      schedule()
    },
    reset() {
      targetHorizontal = 0
      targetVertical = 0
      schedule()
    },
    dispose() {
      cancelAnimationFrame(frame)
      observer.disconnect()
      renderer.domElement.removeEventListener('webglcontextlost', onUnavailable)
      const geometries = new Set()
      const materials = new Set()
      graph.traverse((object) => {
        if (object.geometry) geometries.add(object.geometry)
        if (object.material) materials.add(object.material)
      })
      geometries.forEach((geometry) => geometry.dispose())
      materials.forEach((material) => material.dispose())
      renderer.dispose()
      renderer.domElement.remove()
    },
  }
}
