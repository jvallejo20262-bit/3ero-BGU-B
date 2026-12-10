import { useEffect, useRef } from 'react'

/**
 * Lightweight 2D-canvas "connection field": a jittered lattice of nodes joined
 * by hairlines. Nodes near the cursor brighten and connect in Intelligence Blue.
 * - Pauses when off-screen or tab hidden
 * - Renders a single static frame with prefers-reduced-motion
 * - DPR capped at 2, node count scales with area
 */
export function ConnectionField({ className = '' }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current!
    const ctx = canvas.getContext('2d')!
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let w = 0, h = 0, dpr = 1, raf = 0, visible = true, t = 0
    type Node = { bx: number; by: number; x: number; y: number; p: number }
    let nodes: Node[] = []
    const mouse = { x: -9999, y: -9999, tx: -9999, ty: -9999 }

    const build = () => {
      const r = canvas.getBoundingClientRect()
      w = r.width; h = r.height
      dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = w * dpr; canvas.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const gap = w < 700 ? 74 : 92
      nodes = []
      for (let y = gap / 2; y < h + gap; y += gap)
        for (let x = gap / 2; x < w + gap; x += gap) {
          const bx = x + (Math.random() - 0.5) * gap * 0.55
          const by = y + (Math.random() - 0.5) * gap * 0.55
          nodes.push({ bx, by, x: bx, y: by, p: Math.random() * Math.PI * 2 })
        }
    }

    const draw = () => {
      ctx.clearRect(0, 0, w, h)
      mouse.x += (mouse.tx - mouse.x) * 0.08
      mouse.y += (mouse.ty - mouse.y) * 0.08
      const R = Math.min(260, w * 0.3)
      for (const n of nodes) {
        n.x = n.bx + Math.sin(t * 0.0006 + n.p) * 6
        n.y = n.by + Math.cos(t * 0.0005 + n.p) * 6
      }
      const maxD = 130
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i]
        const da = Math.hypot(a.x - mouse.x, a.y - mouse.y)
        const near = Math.max(0, 1 - da / R)
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j]
          const dx = a.x - b.x, dy = a.y - b.y
          if (Math.abs(dx) > maxD || Math.abs(dy) > maxD) continue
          const d = Math.hypot(dx, dy)
          if (d > maxD) continue
          const k = 1 - d / maxD
          if (near > 0.05) {
            ctx.strokeStyle = `rgba(65,107,206,${0.05 * k + 0.4 * k * near})`
          } else {
            ctx.strokeStyle = `rgba(197,202,209,${0.05 * k})`
          }
          ctx.lineWidth = 1
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke()
        }
        ctx.fillStyle = near > 0.05 ? `rgba(245,246,248,${0.25 + 0.6 * near})` : 'rgba(197,202,209,0.22)'
        const s = 1.2 + near * 1.3
        ctx.fillRect(a.x - s / 2, a.y - s / 2, s, s)
      }
    }

    const loop = (time: number) => {
      t = time
      draw()
      if (visible) raf = requestAnimationFrame(loop)
    }
    const start = () => { cancelAnimationFrame(raf); if (!reduce && visible) raf = requestAnimationFrame(loop) }

    build()
    draw()
    start()

    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect()
      mouse.tx = e.clientX - r.left; mouse.ty = e.clientY - r.top
      if (mouse.x < -9000) { mouse.x = mouse.tx; mouse.y = mouse.ty }
    }
    const onLeave = () => { mouse.tx = -9999; mouse.ty = -9999 }
    const ro = new ResizeObserver(() => { build(); draw() })
    ro.observe(canvas)
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; start() })
    io.observe(canvas)
    const onVis = () => { visible = !document.hidden; start() }
    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('pointerleave', onLeave)
    document.addEventListener('visibilitychange', onVis)
    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); io.disconnect()
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerleave', onLeave)
      document.removeEventListener('visibilitychange', onVis)
    }
  }, [])

  return <canvas ref={ref} className={className} aria-hidden="true" />
}
