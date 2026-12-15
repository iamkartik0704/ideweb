import { useEffect, useRef } from 'react'

const width = 500
const height = 410

function drawStudy(canvas) {
  const ink = canvas.getContext('2d')
  if (!ink) return

  ink.setTransform(2, 0, 0, 2, 0, 0)
  ink.clearRect(0, 0, width, height)

  // Construction guides sit on the same grid as the symbol.
  ink.strokeStyle = '#95573c53'
  ink.lineWidth = 0.75
  ink.setLineDash([3, 5])
  ink.beginPath()
  ink.ellipse(249, 203, 180, 150, -0.43, 0, Math.PI * 2)
  ink.moveTo(249, 27)
  ink.lineTo(249, 381)
  ink.moveTo(40, 203)
  ink.lineTo(460, 203)
  ink.stroke()
  ink.setLineDash([])

  ink.strokeStyle = '#95573c92'
  for (const [x, y] of [[36, 36], [464, 36], [36, 374], [464, 374]]) {
    ink.beginPath()
    ink.moveTo(x - 5, y)
    ink.lineTo(x + 5, y)
    ink.moveTo(x, y - 5)
    ink.lineTo(x, y + 5)
    ink.stroke()
  }

  const symbol = new Path2D('M -123 -52 C -104 -89 -84 -104 -54 -104 H 109 Q 130 -104 140 -115 C 135 -88 121 -75 95 -75 H 69 C 49 -25 41 12 46 43 C 50 68 68 76 83 61 C 90 54 94 46 96 35 H 108 C 108 69 95 101 65 104 C 31 108 10 84 11 46 C 12 10 23 -34 39 -75 H -9 C -21 -16 -32 34 -50 75 C -59 96 -69 105 -86 103 C -101 101 -106 89 -98 76 C -73 39 -56 -10 -42 -75 H -58 Q -84 -75 -108 -48 Z')

  ink.translate(220, 183)
  ink.rotate(-0.135)
  ink.lineJoin = 'round'

  // Offset impressions give the mark depth, like stacked cuts on a press.
  for (let layer = 28; layer > 0; layer -= 1) {
    ink.save()
    ink.translate(layer * 2.15, layer * 1.8)
    ink.fillStyle = '#ebc5a9'
    ink.strokeStyle = '#a34c33'
    ink.lineWidth = 0.72
    ink.fill(symbol)
    ink.stroke(symbol)
    ink.restore()
  }

  ink.fillStyle = '#b74e34'
  ink.fill(symbol)
  ink.save()
  ink.clip(symbol)
  ink.strokeStyle = '#f4d4b66b'
  ink.lineWidth = 0.62
  ink.beginPath()
  for (let x = -240; x < 220; x += 3) {
    ink.moveTo(x, -122)
    ink.lineTo(x + 56, 112)
  }
  ink.stroke()
  ink.restore()
  ink.strokeStyle = '#8f3926'
  ink.lineWidth = 1.1
  ink.stroke(symbol)
}

export default function PiStudy() {
  const ref = useRef(null)

  useEffect(() => {
    drawStudy(ref.current)
  }, [])

  return (
    <div className="pi-study" aria-hidden="true">
      <canvas ref={ref} width={width * 2} height={height * 2} />
    </div>
  )
}
