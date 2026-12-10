import { motion } from 'motion/react'
import { Bell, Check, Search, Sparkles } from 'lucide-react'
import { EASE_OUT } from '../../animations/motion'
import type { ProductId } from '../../data/content'

/**
 * Interface concepts for the NEXORA product lines. These are design concepts
 * with illustrative placeholder data — not screenshots of released software.
 */

const item = (i: number) => ({
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6, ease: EASE_OUT, delay: 0.15 + i * 0.06 },
})

function Chrome({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-titanium/12 bg-obsidian-2 shadow-[0_40px_80px_-40px_rgba(0,0,0,0.8)]">
      <div className="flex items-center gap-3 border-b border-titanium/10 px-4 py-3">
        <div className="flex gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-graphite" />
          <span className="h-2.5 w-2.5 rounded-full bg-graphite" />
          <span className="h-2.5 w-2.5 rounded-full bg-graphite" />
        </div>
        <span className="text-xs text-titanium/60">{title}</span>
        <span className="ml-auto flex items-center gap-1.5 rounded-md border border-titanium/10 px-2 py-1 text-[0.65rem] text-titanium/50">
          <Search className="h-3 w-3" aria-hidden="true" /> Buscar
        </span>
      </div>
      <div className="relative flex-1 overflow-hidden p-4 sm:p-5">{children}</div>
    </div>
  )
}

const STOCK = [
  { sku: 'SKU-1042', name: 'Producto A', loc: 'BOD-01 · A3', v: 0.82 },
  { sku: 'SKU-2187', name: 'Producto B', loc: 'BOD-01 · C1', v: 0.46 },
  { sku: 'SKU-3305', name: 'Producto C', loc: 'BOD-02 · B4', v: 0.14 },
  { sku: 'SKU-4410', name: 'Producto D', loc: 'BOD-02 · A2', v: 0.67 },
  { sku: 'SKU-5126', name: 'Producto E', loc: 'BOD-01 · D5', v: 0.31 },
]

function InventoryMock() {
  return (
    <Chrome title="Inventario · Resumen de stock">
      <div className="grid grid-cols-3 gap-2.5">
        {['Bodegas', 'Ubicaciones', 'Alertas'].map((k, i) => (
          <motion.div key={k} {...item(i)} className="rounded-lg border border-titanium/10 bg-obsidian-3 p-3">
            <div className="text-[0.62rem] uppercase tracking-wider text-titanium/50">{k}</div>
            <div className="mt-2 h-2 w-10 rounded-full bg-titanium/25" />
          </motion.div>
        ))}
      </div>
      <div className="mt-4 overflow-hidden rounded-lg border border-titanium/10">
        <div className="grid grid-cols-[1fr_1fr_1.3fr] gap-3 border-b border-titanium/10 bg-obsidian-3 px-3 py-2 text-[0.62rem] uppercase tracking-wider text-titanium/50">
          <span>Producto</span><span className="max-sm:hidden">Ubicación</span><span>Nivel de stock</span>
        </div>
        {STOCK.map((r, i) => (
          <motion.div key={r.sku} {...item(i + 3)} className="grid grid-cols-[1fr_1fr_1.3fr] items-center gap-3 border-b border-titanium/5 px-3 py-2.5 text-xs last:border-0">
            <span>
              <span className="block text-arctic">{r.name}</span>
              <span className="text-[0.62rem] text-titanium/45">{r.sku}</span>
            </span>
            <span className="text-titanium/60 max-sm:hidden">{r.loc}</span>
            <span className="flex items-center gap-2">
              <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-graphite">
                <motion.span
                  className={`block h-full rounded-full ${r.v < 0.2 ? 'bg-blue' : 'bg-titanium'}`}
                  initial={{ width: 0 }}
                  animate={{ width: `${r.v * 100}%` }}
                  transition={{ duration: 1.1, ease: EASE_OUT, delay: 0.35 + i * 0.07 }}
                />
              </span>
              {r.v < 0.2 && <Bell className="h-3 w-3 text-blue" aria-label="Stock bajo" />}
            </span>
          </motion.div>
        ))}
      </div>
    </Chrome>
  )
}

function MobileMock() {
  return (
    <div className="flex h-full items-center justify-center gap-6">
      <motion.div
        initial={{ y: 40, rotate: -4, opacity: 0 }}
        animate={{ y: 0, rotate: -4, opacity: 1 }}
        transition={{ duration: 0.9, ease: EASE_OUT }}
        className="relative h-[92%] max-h-[440px] aspect-[9/18.5] rounded-[34px] border border-titanium/20 bg-obsidian-2 p-2.5 shadow-[0_40px_80px_-30px_rgba(0,0,0,0.9)]"
      >
        <div className="flex h-full flex-col overflow-hidden rounded-[26px] bg-obsidian-3 p-3.5">
          <div className="mx-auto mb-3 h-1.5 w-14 rounded-full bg-graphite" />
          <div className="text-[0.6rem] uppercase tracking-widest text-titanium/50">Nuevo pedido</div>
          <div className="mt-1 font-display text-sm font-semibold">Visita a cliente</div>
          <div className="mt-3 space-y-2">
            {[0.9, 0.7, 0.8].map((w, i) => (
              <motion.div key={i} {...item(i)} className="flex items-center gap-2 rounded-lg bg-obsidian-2 p-2">
                <span className="h-6 w-6 rounded-md bg-graphite" />
                <span className="h-1.5 rounded-full bg-titanium/30" style={{ width: `${w * 60}%` }} />
                <span className="ml-auto text-[0.6rem] text-titanium/60">×{i + 2}</span>
              </motion.div>
            ))}
          </div>
          <motion.div {...item(4)} className="mt-auto flex items-center justify-center gap-1.5 rounded-xl bg-blue py-2.5 text-[0.7rem] font-medium">
            <Check className="h-3 w-3" aria-hidden="true" /> Confirmar pedido
          </motion.div>
        </div>
      </motion.div>
      <motion.div
        initial={{ y: 60, rotate: 5, opacity: 0 }}
        animate={{ y: 24, rotate: 5, opacity: 1 }}
        transition={{ duration: 1, ease: EASE_OUT, delay: 0.12 }}
        className="relative hidden h-[78%] max-h-[380px] aspect-[9/18.5] rounded-[30px] border border-titanium/15 bg-obsidian-2 p-2 sm:block"
      >
        <div className="flex h-full flex-col gap-2 overflow-hidden rounded-[23px] bg-obsidian-3 p-3">
          <div className="text-[0.55rem] uppercase tracking-widest text-titanium/50">Ruta</div>
          <svg viewBox="0 0 100 120" className="w-full flex-1" aria-hidden="true">
            <motion.path d="M15 105 L15 70 L50 70 L50 35 L85 35 L85 12" fill="none" stroke="#416BCE" strokeWidth="2.5"
              initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.4, ease: EASE_OUT, delay: 0.4 }} />
            {[[15, 105], [50, 70], [85, 35]].map(([x, y], i) => (
              <circle key={i} cx={x} cy={y} r="4" fill="#F5F6F8" />
            ))}
          </svg>
        </div>
      </motion.div>
    </div>
  )
}

const SERIES = [22, 30, 26, 38, 34, 46, 42, 55, 51, 63, 60, 72]
function IntelligenceMock() {
  const max = 80
  const pts = SERIES.map((v, i) => `${(i / (SERIES.length - 1)) * 100},${40 - (v / max) * 40}`).join(' ')
  return (
    <Chrome title="Inteligencia · Rendimiento">
      <div className="grid grid-cols-3 gap-2.5">
        {['Ventas', 'Margen', 'Rotación'].map((k, i) => (
          <motion.div key={k} {...item(i)} className="rounded-lg border border-titanium/10 bg-obsidian-3 p-3">
            <div className="text-[0.62rem] uppercase tracking-wider text-titanium/50">{k}</div>
            <div className="mt-2 flex items-end gap-0.5" aria-hidden="true">
              {[3, 5, 4, 7, 6, 8].map((h, j) => (
                <motion.span key={j} className={`inline-block w-1.5 rounded-sm ${j === 5 ? 'bg-blue' : 'bg-titanium/30'}`}
                  initial={{ height: 0 }} animate={{ height: h * 2.4 }} transition={{ duration: 0.6, delay: 0.3 + j * 0.05 + i * 0.1 }} />
              ))}
            </div>
          </motion.div>
        ))}
      </div>
      <motion.div {...item(3)} className="mt-4 rounded-lg border border-titanium/10 bg-obsidian-3 p-4">
        <div className="flex items-center justify-between text-[0.62rem] uppercase tracking-wider text-titanium/50">
          <span>Tendencia · 12 periodos</span>
          <span className="flex gap-3"><span className="text-arctic">Real</span><span>Proyección</span></span>
        </div>
        <svg viewBox="0 -2 100 44" preserveAspectRatio="none" className="mt-3 h-36 w-full" aria-hidden="true">
          {[0, 10, 20, 30, 40].map((y) => <line key={y} x1="0" x2="100" y1={y} y2={y} stroke="#C5CAD1" strokeOpacity="0.08" strokeWidth="0.3" vectorEffect="non-scaling-stroke" />)}
          <motion.polygon points={`0,40 ${pts} 100,40`} fill="#416BCE" initial={{ opacity: 0 }} animate={{ opacity: 0.12 }} transition={{ delay: 0.9, duration: 0.8 }} />
          <defs>
            <clipPath id="trend-reveal">
              <motion.rect x="0" y="-2" height="44" initial={{ width: 0 }} animate={{ width: 100 }} transition={{ duration: 1.4, ease: EASE_OUT, delay: 0.35 }} />
            </clipPath>
          </defs>
          <polyline points={pts} fill="none" stroke="#416BCE" strokeWidth="2" vectorEffect="non-scaling-stroke" clipPath="url(#trend-reveal)" />
          <line x1="100" x2="100" y1="0" y2="40" stroke="#C5CAD1" strokeOpacity="0.2" strokeDasharray="1 1" vectorEffect="non-scaling-stroke" />
        </svg>
      </motion.div>
    </Chrome>
  )
}

function AIMock() {
  return (
    <Chrome title="IA · Asistente de operaciones">
      <div className="flex h-full flex-col gap-3">
        <motion.div {...item(0)} className="ml-auto max-w-[80%] rounded-2xl rounded-br-sm bg-graphite px-4 py-2.5 text-xs leading-relaxed">
          ¿Qué productos debemos reponer esta semana?
        </motion.div>
        <motion.div {...item(2)} className="max-w-[88%] rounded-2xl rounded-bl-sm border border-titanium/10 bg-obsidian-3 px-4 py-3 text-xs leading-relaxed">
          <div className="mb-2 flex items-center gap-1.5 text-[0.62rem] uppercase tracking-wider text-blue">
            <Sparkles className="h-3 w-3" aria-hidden="true" /> Análisis
          </div>
          <span className="text-titanium/80">Según las ventas recientes y el stock actual, tres productos podrían agotarse antes de la próxima entrega:</span>
          <ul className="mt-2 space-y-1.5">
            {['Producto C', 'Producto E', 'Producto B'].map((p, i) => (
              <motion.li key={p} {...item(4 + i)} className="flex items-center gap-2">
                <span className="h-1 w-1 rounded-full bg-blue" />
                <span className="text-arctic">{p}</span>
              </motion.li>
            ))}
          </ul>
        </motion.div>
        <motion.div {...item(7)} className="flex flex-wrap gap-2">
          <span className="rounded-full bg-blue px-3 py-1.5 text-[0.68rem] font-medium">Crear orden de compra</span>
          <span className="rounded-full border border-titanium/15 px-3 py-1.5 text-[0.68rem] text-titanium/70">Avisar a compras</span>
        </motion.div>
        <div className="mt-auto flex items-center gap-2 rounded-xl border border-titanium/10 px-3 py-2.5 text-xs text-titanium/40">
          Pregunta sobre tu operación…
          <motion.span className="h-3.5 w-px bg-titanium/60" animate={{ opacity: [1, 0, 1] }} transition={{ duration: 1.1, repeat: Infinity }} />
        </div>
      </div>
    </Chrome>
  )
}

export const MOCKUPS: Record<ProductId, () => React.JSX.Element> = {
  inventory: InventoryMock,
  mobile: MobileMock,
  intelligence: IntelligenceMock,
  ai: AIMock,
}
