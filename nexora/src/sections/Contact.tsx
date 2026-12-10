import { AnimatePresence, motion } from 'motion/react'
import { AlertCircle, CheckCircle2, Loader2 } from 'lucide-react'
import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from 'react'
import { CONTACT, OTHER_INTEREST } from '../data/content'
import { EASE_OUT } from '../animations/motion'
import { onInterest } from '../lib/interest'
import { submitContact, type ContactPayload } from '../lib/contact'
import { Eyebrow } from '../components/ui/Eyebrow'
import { SplitHeading } from '../components/ui/SplitHeading'
import { Reveal } from '../components/ui/Reveal'
import { Button } from '../components/ui/Button'

type Errors = Partial<Record<keyof ContactPayload, string>>
type Status = { kind: 'idle' } | { kind: 'loading' } | { kind: 'success' } | { kind: 'error'; message: string }

const EMPTY: ContactPayload = { name: '', company: '', email: '', phone: '', interest: '', message: '' }

function validate(v: ContactPayload): Errors {
  const e: Errors = {}
  if (v.name.trim().length < 2) e.name = 'Escribe tu nombre completo.'
  if (v.company.trim().length < 2) e.company = 'Escribe el nombre de tu empresa.'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.email.trim())) e.email = 'Escribe un correo empresarial válido.'
  if (v.phone.trim() && !/^\+?[\d\s().-]{7,20}$/.test(v.phone.trim())) e.phone = 'Escribe un teléfono válido, con código de país.'
  if (!v.interest) e.interest = 'Elige qué estás buscando.'
  if (v.message.trim().length < 20) e.message = 'Describe tu proyecto con al menos 20 caracteres.'
  return e
}

function Field({ label, error, optional, children, id }: { label: string; error?: string; optional?: boolean; children: ReactNode; id: string }) {
  return (
    <div className="group relative">
      <label htmlFor={id} className="mb-2 flex items-baseline justify-between text-xs font-medium uppercase tracking-[0.14em] text-titanium/70">
        {label}
        {optional && <span className="normal-case tracking-normal text-titanium/40">Opcional</span>}
      </label>
      {children}
      <AnimatePresence>
        {error && (
          <motion.p id={`${id}-error`} initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            className="mt-2 flex items-center gap-1.5 text-xs text-arctic">
            <AlertCircle className="h-3.5 w-3.5 shrink-0 text-blue" aria-hidden="true" /> {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  )
}

const inputCls = (err?: string) =>
  `w-full rounded-xl border bg-obsidian/60 px-4 py-3.5 text-[0.98rem] text-arctic placeholder:text-titanium/35 transition-colors duration-300 focus:border-blue focus:outline-none focus-visible:outline-none focus:ring-2 focus:ring-blue/30 ${
    err ? 'border-arctic/60' : 'border-titanium/15 hover:border-titanium/30'
  }`

export function Contact() {
  const uid = useId()
  const [values, setValues] = useState<ContactPayload>(EMPTY)
  const [errors, setErrors] = useState<Errors>({})
  const [submitted, setSubmitted] = useState(false)
  const [status, setStatus] = useState<Status>({ kind: 'idle' })
  const formRef = useRef<HTMLFormElement>(null)
  const statusRef = useRef<HTMLDivElement>(null)

  useEffect(() => onInterest((interest) => {
    setValues((v) => ({ ...v, interest: CONTACT.interests.includes(interest) ? interest : OTHER_INTEREST }))
  }), [])

  const set = (k: keyof ContactPayload) => (e: { target: { value: string } }) => {
    const next = { ...values, [k]: e.target.value }
    setValues(next)
    if (submitted) setErrors(validate(next))
  }

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setSubmitted(true)
    const errs = validate(values)
    setErrors(errs)
    const first = Object.keys(errs)[0]
    if (first) {
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus()
      return
    }
    setStatus({ kind: 'loading' })
    const res = await submitContact(values)
    if (res.ok) {
      setStatus({ kind: 'success' })
      setValues(EMPTY)
      setSubmitted(false)
    } else {
      setStatus({ kind: 'error', message: res.message })
    }
    requestAnimationFrame(() => statusRef.current?.focus())
  }

  const fid = (k: string) => `${uid}-${k}`
  const aria = (k: keyof ContactPayload) => ({
    id: fid(k), name: k, 'aria-invalid': !!errors[k] || undefined, 'aria-describedby': errors[k] ? `${fid(k)}-error` : undefined,
  })

  return (
    <section id="contact" aria-labelledby="contact-title" className="relative overflow-hidden bg-obsidian py-24 outline-none md:py-36">
      <div aria-hidden="true" className="pointer-events-none absolute -left-[20vmax] bottom-[-20vmax] h-[55vmax] w-[55vmax] rounded-full opacity-[0.14] blur-3xl"
        style={{ background: 'radial-gradient(circle, #416BCE 0%, transparent 62%)' }} />
      <div className="container-x relative grid gap-14 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <Reveal><Eyebrow index="07">Contacto</Eyebrow></Reveal>
          <SplitHeading id="contact-title" lines={CONTACT.title}
            className="mt-6 font-display text-[clamp(2.4rem,5.6vw,5rem)] font-semibold leading-[1.0] tracking-[-0.035em]"
            lineClassName={(i) => (i === 1 ? 'text-titanium-gradient' : '')} />
          <Reveal delay={0.15}>
            <p className="mt-7 max-w-md text-[1.05rem] leading-relaxed text-titanium/75">{CONTACT.subtitle}</p>
          </Reveal>
          <Reveal delay={0.25}>
            <ol className="mt-12 space-y-5 border-l border-titanium/15 pl-6 text-sm text-titanium/70">
              {CONTACT.steps.map((t, i) => (
                <li key={t} className="relative">
                  <span className="absolute -left-[27.5px] top-1.5 h-1.5 w-1.5 rounded-full bg-blue" aria-hidden="true" />
                  <span className="mr-2 font-display text-titanium/40">0{i + 1}</span>{t}
                </li>
              ))}
            </ol>
          </Reveal>
        </div>

        <Reveal className="lg:col-span-7" delay={0.1}>
          <form ref={formRef} onSubmit={onSubmit} noValidate aria-describedby={`${uid}-req`}
            className="rounded-[28px] border border-titanium/12 bg-obsidian-2/80 p-6 backdrop-blur sm:p-10">
            <p id={`${uid}-req`} className="sr-only">Todos los campos son obligatorios excepto el teléfono.</p>
            <div className="grid gap-6 sm:grid-cols-2">
              <Field label="Nombre completo" id={fid('name')} error={errors.name}>
                <input {...aria('name')} autoComplete="name" value={values.name} onChange={set('name')} className={inputCls(errors.name)} placeholder="Tu nombre" />
              </Field>
              <Field label="Empresa" id={fid('company')} error={errors.company}>
                <input {...aria('company')} autoComplete="organization" value={values.company} onChange={set('company')} className={inputCls(errors.company)} placeholder="Nombre de la empresa" />
              </Field>
              <Field label="Correo empresarial" id={fid('email')} error={errors.email}>
                <input {...aria('email')} type="email" inputMode="email" autoComplete="email" value={values.email} onChange={set('email')} className={inputCls(errors.email)} placeholder="nombre@empresa.com" />
              </Field>
              <Field label="Teléfono" id={fid('phone')} error={errors.phone} optional>
                <input {...aria('phone')} type="tel" inputMode="tel" autoComplete="tel" value={values.phone} onChange={set('phone')} className={inputCls(errors.phone)} placeholder="+593 99 000 0000" />
              </Field>
              <div className="sm:col-span-2">
                <Field label="¿Qué estás buscando?" id={fid('interest')} error={errors.interest}>
                  <div className="relative">
                    <select {...aria('interest')} value={values.interest} onChange={set('interest')} className={`${inputCls(errors.interest)} appearance-none pr-10 ${values.interest ? '' : 'text-titanium/40'}`}>
                      <option value="" disabled>Selecciona una opción</option>
                      {CONTACT.interests.map((o) => <option key={o} value={o} className="bg-obsidian text-arctic">{o}</option>)}
                    </select>
                    <span aria-hidden="true" className="pointer-events-none absolute right-4 top-1/2 h-2 w-2 -translate-y-[70%] rotate-45 border-b border-r border-titanium/60" />
                  </div>
                </Field>
              </div>
              <div className="sm:col-span-2">
                <Field label="Descripción del proyecto" id={fid('message')} error={errors.message}>
                  <textarea {...aria('message')} rows={5} value={values.message} onChange={set('message')} className={`${inputCls(errors.message)} resize-y`} placeholder="Cuéntanos sobre tu empresa y lo que quieres lograr." />
                </Field>
              </div>
            </div>

            <div className="mt-8 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <Button type="submit" disabled={status.kind === 'loading'} icon={status.kind !== 'loading'} className="sm:min-w-[240px]">
                {status.kind === 'loading' ? (<span className="flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Enviando…</span>) : CONTACT.cta}
              </Button>
              <p className="text-xs text-titanium/45">Solo usamos tus datos para responder a esta solicitud.</p>
            </div>

            <div ref={statusRef} tabIndex={-1} role="status" aria-live="polite" className="outline-none">
              <AnimatePresence mode="wait">
                {status.kind === 'success' && (
                  <motion.div key="ok" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.4, ease: EASE_OUT }}
                    className="mt-6 flex items-start gap-3 rounded-xl border border-blue/40 bg-blue/10 p-4 text-sm">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-blue" aria-hidden="true" />
                    <span>Gracias, recibimos tu mensaje. Te responderemos pronto.</span>
                  </motion.div>
                )}
                {status.kind === 'error' && (
                  <motion.div key="err" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.4, ease: EASE_OUT }}
                    className="mt-6 flex items-start gap-3 rounded-xl border border-titanium/25 bg-graphite/40 p-4 text-sm">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-titanium" aria-hidden="true" />
                    <span>{status.message}</span>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </form>
        </Reveal>
      </div>
    </section>
  )
}
