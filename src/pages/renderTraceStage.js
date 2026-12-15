import {
  AmbientLight, BoxGeometry, DirectionalLight, Group, Mesh, MeshBasicMaterial, MeshStandardMaterial,
  OrthographicCamera, Scene, Vector3, WebGLRenderer,
} from 'three'

const heights = (values) => values.map((value) => Math.max(0.5, value * 0.41))
const copyDuration = 470
const introStagger = 54

export default function renderTraceStage(host, labels, initial, onUnavailable) {
  const colors = getComputedStyle(host)
  const palette = {
    base: colors.getPropertyValue('--raised').trim(),
    slot: colors.getPropertyValue('--line').trim(),
    bars: colors.getPropertyValue('--stage-edge').trim(),
    index: colors.getPropertyValue('--accent').trim(),
    current: colors.getPropertyValue('--signal').trim(),
  }
  const renderer = new WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6))
  renderer.domElement.setAttribute('aria-hidden', 'true')
  renderer.domElement.addEventListener('webglcontextlost', onUnavailable)
  host.append(renderer.domElement)

  const scene = new Scene()
  const camera = new OrthographicCamera(-6, 6, 4, -4, 0.1, 40)
  camera.position.set(6, 4.4, 13)
  camera.lookAt(0, 1.32, 0)
  const key = new DirectionalLight(0xfff3da, 2.5)
  key.position.set(-4, 8, 4)
  const rim = new DirectionalLight(palette.index, 1.7)
  rim.position.set(4, 2, -4)
  scene.add(key, rim, new AmbientLight(0xf0f5e7, 1.45))
  const model = new Group()
  scene.add(model)

  const base = new Mesh(new BoxGeometry(8.6, 0.19, 2.2), new MeshStandardMaterial({
    color: palette.base, metalness: 0.37, roughness: 0.43,
  }))
  base.position.y = -0.11
  model.add(base)

  const barGeometry = new BoxGeometry(1.08, 1, 1.06)
  const slotGeometry = new BoxGeometry(1.38, 0.045, 1.58)
  const slotMaterial = new MeshStandardMaterial({ color: palette.slot, roughness: 0.52 })
  const bars = heights(initial.dataStructureState).map((height, index) => {
    const x = (index - 2) * 1.57
    const slot = new Mesh(slotGeometry, slotMaterial)
    slot.position.x = x
    const bar = new Mesh(barGeometry, new MeshStandardMaterial({ roughness: 0.42, metalness: 0.22 }))
    bar.scale.y = height
    bar.position.set(x, height / 2, 0)
    model.add(slot, bar)
    return bar
  })

  const copy = new Mesh(
    new BoxGeometry(0.48, 0.12, 0.48),
    new MeshBasicMaterial({ color: palette.current, transparent: true }),
  )
  copy.visible = false
  model.add(copy)

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  const point = new Vector3()
  let current = initial
  let target = heights(initial.dataStructureState)
  let transfer = null
  let entrance = null
  let visible = false
  let animation = 0
  let width = 0
  let height = 0

  function schedule() {
    if (!animation) animation = requestAnimationFrame(draw)
  }

  function draw(now) {
    animation = 0
    if (!width || !height) return
    const introTime = entrance === null ? Infinity : now - entrance
    const copying = visible && !reduced.matches && transfer !== null
    const copyProgress = copying ? Math.min((now - transfer.start) / copyDuration, 1) : 1
    let moving = false
    bars.forEach((bar, index) => {
      const settle = Math.max(0, Math.min(1, (introTime - index * introStagger) / 450))
      const growing = !reduced.matches && settle < 1
      const waitingForCopy = copyProgress < 0.56 && index === transfer.to
      let next = bar.scale.y
      if (growing) {
        const rise = 1 - (1 - settle) ** 3
        next = target[index] * (0.28 + 0.72 * rise)
      } else if (!waitingForCopy) {
        next += (target[index] - next) * (reduced.matches || !visible ? 1 : 0.22)
      }
      bar.scale.y = next
      bar.position.y = next / 2
      moving ||= growing || Math.abs(target[index] - next) > 0.003
    })
    copy.visible = copying && copyProgress < 1
    if (copy.visible) {
      const from = bars[transfer.from]
      const to = bars[transfer.to]
      const slide = copyProgress * copyProgress * (3 - 2 * copyProgress)
      copy.position.set(
        from.position.x + (to.position.x - from.position.x) * slide,
        transfer.height + Math.sin(Math.PI * copyProgress) * 0.48,
        0.38,
      )
      copy.rotation.y = copyProgress * 0.7
      copy.material.opacity = Math.min(copyProgress * 10, (1 - copyProgress) * 5, 1)
    }
    if (copyProgress === 1) transfer = null

    renderer.render(scene, camera)
    bars.forEach((bar, index) => {
      const label = labels.current[index]
      if (!label) return
      bar.localToWorld(point.set(0, 0.5, 0)).project(camera)
      label.style.left = `${(point.x * 0.5 + 0.5) * 100}%`
      label.style.top = `${(0.5 - point.y * 0.5) * 100}%`
    })
    if (visible && (moving || copy.visible)) schedule()
  }

  function select(frame) {
    const { dataStructureState, variables } = frame
    const sequential = frame.index === current.index + 1
    if (frame.index !== current.index) entrance = null
    current = frame
    target = heights(dataStructureState)
    transfer = null
    if (visible && !reduced.matches && sequential && frame.line === 8) {
      const from = variables.j
      const to = from + 1
      transfer = { from, to, start: performance.now(), height: target[to] + 0.16 }
    }
    bars.forEach((bar, index) => {
      let color = palette.bars
      if (index === variables.i) color = palette.index
      if (index === variables.j) color = palette.current
      bar.material.color.set(color)
    })
    schedule()
  }

  const observer = new ResizeObserver(() => {
    width = host.clientWidth
    height = host.clientHeight
    if (!width || !height) return
    const aspect = width / height
    const span = Math.max(5.8, 9.2 / aspect)
    camera.left = -span * aspect / 2
    camera.right = span * aspect / 2
    camera.top = span / 2
    camera.bottom = -span / 2
    camera.updateProjectionMatrix()
    renderer.setSize(width, height, false)
    schedule()
  })
  observer.observe(host)
  let entered = false
  const viewport = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting && entry.intersectionRatio >= 0.2
    if (visible && !entered) {
      entered = true
      if (!reduced.matches && current.index === 0) entrance = performance.now()
    }
    if (!visible) entrance = null
    schedule()
  }, { threshold: [0, 0.2] })
  viewport.observe(host)
  reduced.addEventListener('change', schedule)
  select(initial)

  return {
    select,
    dispose() {
      observer.disconnect()
      viewport.disconnect()
      reduced.removeEventListener('change', schedule)
      cancelAnimationFrame(animation)
      base.geometry.dispose()
      base.material.dispose()
      barGeometry.dispose()
      slotGeometry.dispose()
      slotMaterial.dispose()
      copy.geometry.dispose()
      copy.material.dispose()
      bars.forEach((bar) => bar.material.dispose())
      renderer.domElement.removeEventListener('webglcontextlost', onUnavailable)
      renderer.dispose()
      renderer.domElement.remove()
    },
  }
}
