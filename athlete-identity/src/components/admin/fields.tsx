/** Controles de formulario del panel admin. */
import { ArrowDown, ArrowUp, Plus, Trash, Upload } from "lucide-react";
import { useRef, useState, type ReactNode } from "react";
import { deleteImage, saveImage, uid } from "../../lib/media";
import { Img } from "../ui/primitives";

const base = "w-full rounded-md bg-ink-700 border border-bone/10 px-3 py-2.5 text-sm text-bone placeholder:text-bone/30 focus:outline-none focus:border-accent";

export function Label({ children, hint }: { children: ReactNode; hint?: string }) {
  return (
    <span className="mb-1.5 flex items-baseline justify-between gap-2 font-mono text-[10px] tracking-[0.2em] uppercase text-bone/50">
      {children}
      {hint && <span className="normal-case tracking-normal text-bone/30">{hint}</span>}
    </span>
  );
}

export function Text({ label, value, onChange, placeholder, hint, type = "text" }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; hint?: string; type?: string }) {
  return (
    <label className="block">
      <Label hint={hint}>{label}</Label>
      <input type={type} className={base} value={value ?? ""} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

export function Area({ label, value, onChange, placeholder, rows = 3 }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; rows?: number }) {
  return (
    <label className="block">
      <Label>{label}</Label>
      <textarea className={base + " resize-y"} rows={rows} value={value ?? ""} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

/** Número opcional: vacío = null (no se muestra en el widget). */
export function Num({ label, value, onChange, hint }: { label: string; value: number | null | undefined; onChange: (v: number | null) => void; hint?: string }) {
  return (
    <label className="block">
      <Label hint={hint}>{label}</Label>
      <input
        type="number"
        inputMode="decimal"
        min={0}
        className={base}
        value={value ?? ""}
        placeholder="Vacío = no se muestra"
        onChange={(e) => onChange(e.target.value === "" ? null : Math.max(0, Number(e.target.value)))}
      />
    </label>
  );
}

export function Select<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: { id: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <label className="block">
      <Label>{label}</Label>
      <select className={base} value={value} onChange={(e) => onChange(e.target.value as T)}>
        {options.map((o) => (
          <option key={o.id} value={o.id}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}

export function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="inline-flex items-center gap-2 text-sm text-bone/80 cursor-pointer">
      <input type="checkbox" className="h-4 w-4 accent-[rgb(var(--accent))]" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      {label}
    </label>
  );
}

/** Imagen: subir archivo o pegar URL. */
export function ImageInput({ label, value, onChange }: { label: string; value?: string; onChange: (v: string) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const onFile = async (f?: File) => {
    if (!f) return;
    setBusy(true);
    try {
      const { ref } = await saveImage(f);
      await deleteImage(value);
      onChange(ref);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div>
      <Label>{label}</Label>
      <div className="flex gap-3 items-start">
        <div className="h-20 w-20 shrink-0 overflow-hidden rounded-md bg-ink-700 border border-bone/10">{value && <Img src={value} alt="" className="h-full w-full object-cover" />}</div>
        <div className="flex-1 space-y-2">
          <div className="flex gap-2">
            <button type="button" onClick={() => input.current?.click()} className="inline-flex items-center gap-2 rounded-md border border-bone/20 px-3 py-2 text-xs hover:border-accent">
              <Upload size={14} /> {busy ? "Subiendo…" : "Subir"}
            </button>
            {value && (
              <button
                type="button"
                onClick={async () => {
                  await deleteImage(value);
                  onChange("");
                }}
                className="inline-flex items-center gap-2 rounded-md border border-bone/20 px-3 py-2 text-xs hover:border-red-400 hover:text-red-300"
              >
                <Trash size={14} /> Quitar
              </button>
            )}
          </div>
          <input className={base} placeholder="…o pega una URL https://" value={value?.startsWith("http") ? value : ""} onChange={(e) => onChange(e.target.value)} />
        </div>
        <input ref={input} type="file" accept="image/*" hidden onChange={(e) => onFile(e.target.files?.[0])} />
      </div>
    </div>
  );
}

/** Editor de listas con agregar, borrar y reordenar. */
export function ListEditor<T extends { id: string }>({
  items,
  onChange,
  create,
  render,
  addLabel,
  title,
}: {
  items: T[];
  onChange: (items: T[]) => void;
  create: () => Omit<T, "id">;
  render: (item: T, set: (patch: Partial<T>) => void) => ReactNode;
  addLabel: string;
  title?: (item: T) => string;
}) {
  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };
  return (
    <div className="space-y-3">
      {items.map((it, i) => (
        <div key={it.id} className="rounded-lg border border-bone/10 bg-ink-800 p-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <span className="font-mono text-[10px] tracking-[0.2em] uppercase text-bone/40 truncate">
              {String(i + 1).padStart(2, "0")} {title?.(it)}
            </span>
            <div className="flex gap-1">
              <IconBtn label="Subir" onClick={() => move(i, -1)} disabled={i === 0}><ArrowUp size={14} /></IconBtn>
              <IconBtn label="Bajar" onClick={() => move(i, 1)} disabled={i === items.length - 1}><ArrowDown size={14} /></IconBtn>
              <IconBtn label="Eliminar" danger onClick={() => onChange(items.filter((x) => x.id !== it.id))}><Trash size={14} /></IconBtn>
            </div>
          </div>
          <div className="space-y-3">{render(it, (patch) => onChange(items.map((x) => (x.id === it.id ? { ...x, ...patch } : x))))}</div>
        </div>
      ))}
      <button type="button" onClick={() => onChange([...items, { ...create(), id: uid() } as T])} className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-dashed border-bone/20 py-3 text-sm text-bone/70 hover:border-accent hover:text-accent">
        <Plus size={16} /> {addLabel}
      </button>
    </div>
  );
}

export function IconBtn({ children, onClick, label, disabled, danger }: { children: ReactNode; onClick: () => void; label: string; disabled?: boolean; danger?: boolean }) {
  return (
    <button type="button" aria-label={label} title={label} disabled={disabled} onClick={onClick} className={`h-8 w-8 grid place-items-center rounded-md border border-bone/10 disabled:opacity-30 ${danger ? "hover:border-red-400 hover:text-red-300" : "hover:border-bone/40"}`}>
      {children}
    </button>
  );
}

export function Row({ children }: { children: ReactNode }) {
  return <div className="grid grid-cols-2 gap-3">{children}</div>;
}

export function Note({ children, tone = "info" }: { children: ReactNode; tone?: "info" | "warn" }) {
  return <div className={`rounded-md border px-3 py-2.5 text-xs leading-relaxed ${tone === "warn" ? "border-amber-400/30 bg-amber-400/5 text-amber-200/90" : "border-bone/10 bg-bone/[0.03] text-bone/60"}`}>{children}</div>;
}
