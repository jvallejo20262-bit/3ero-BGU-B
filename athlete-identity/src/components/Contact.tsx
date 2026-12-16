/** H. CONTACT — canales de contacto y botón de propuestas comerciales. */
import { motion } from "framer-motion";
import { ArrowUpRight, Camera, Globe, Handshake, Mail, MessageCircle } from "lucide-react";
import { useProfile } from "../store/profile";
import { EASE, Reveal, fullName, safeUrl } from "./ui/primitives";

export function Contact() {
  const { profile } = useProfile();
  const c = profile.contact;
  const ig = (c.instagram || profile.instagram.username).replace(/^@/, "");
  const name = fullName(profile.identity);
  const wa = c.whatsapp.replace(/\D/g, "");

  const links = [
    ig && { icon: Camera, label: "Instagram", value: "@" + ig, href: `https://instagram.com/${ig}` },
    c.email && { icon: Mail, label: "Correo", value: c.email, href: `mailto:${c.email}` },
    wa && { icon: MessageCircle, label: "WhatsApp", value: "+" + wa, href: `https://wa.me/${wa}` },
    safeUrl(c.website) && { icon: Globe, label: "Web", value: c.website.replace(/^https?:\/\//, ""), href: safeUrl(c.website)! },
  ].filter(Boolean) as { icon: typeof Mail; label: string; value: string; href: string }[];

  const proposals = c.proposalsEmail || c.email;
  const proposalHref = proposals
    ? `mailto:${proposals}?subject=${encodeURIComponent("Propuesta de colaboración" + (name ? " — " + name : ""))}&body=${encodeURIComponent("Hola,\n\nMe gustaría proponerte una colaboración:\n\n• Marca / empresa:\n• Tipo de colaboración:\n• Fechas:\n\nGracias.")}`
    : undefined;

  return (
    <section id="contact" className="relative px-5 md:px-10 pt-28 md:pt-40 pb-12">
      <Reveal>
        <div className="font-mono text-[11px] tracking-[0.3em] uppercase text-bone/50">
          <span className="text-accent">08</span> — Connect with me
        </div>
      </Reveal>
      <h2 className="mt-6 font-display font-black uppercase leading-[0.82] tracking-tightest [font-stretch:75%] text-[18vw] md:text-[12vw] xl:text-[180px]">
        <span className="block overflow-hidden">
          <motion.span className="block" initial={{ y: "100%" }} whileInView={{ y: 0 }} viewport={{ once: true }} transition={{ duration: 1.1, ease: EASE }}>
            Let’s run
          </motion.span>
        </span>
        <span className="block overflow-hidden">
          <motion.span className="block text-accent" initial={{ y: "100%" }} whileInView={{ y: 0 }} viewport={{ once: true }} transition={{ duration: 1.1, ease: EASE, delay: 0.1 }}>
            together.
          </motion.span>
        </span>
      </h2>

      {proposalHref && (
        <Reveal delay={0.2} className="mt-12">
          <a href={proposalHref} className="group inline-flex items-center gap-3 rounded-full bg-accent text-ink px-7 py-4 text-base font-bold hover:brightness-110 transition">
            <Handshake size={20} /> Propuestas y patrocinios
            <ArrowUpRight size={20} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
        </Reveal>
      )}

      {links.length > 0 ? (
        <ul className="mt-20 border-t border-bone/15">
          {links.map((l, i) => (
            <motion.li key={l.label} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.8, ease: EASE, delay: i * 0.06 }}>
              <a href={l.href} target={l.href.startsWith("http") ? "_blank" : undefined} rel="noreferrer" className="group grid grid-cols-[2rem_1fr_auto] md:grid-cols-[3rem_12rem_1fr_auto] items-center gap-4 border-b border-bone/10 py-6 hover:pl-3 transition-all duration-500">
                <l.icon size={20} className="text-bone/50 group-hover:text-accent transition-colors" />
                <span className="font-mono text-[11px] tracking-[0.25em] uppercase text-bone/50 hidden md:block">{l.label}</span>
                <span className="font-display text-xl md:text-3xl font-semibold truncate">{l.value}</span>
                <ArrowUpRight className="text-bone/40 group-hover:text-accent group-hover:rotate-45 transition duration-500" />
              </a>
            </motion.li>
          ))}
        </ul>
      ) : (
        <p className="mt-16 font-mono text-xs tracking-widest uppercase text-bone/40">Agrega tus datos de contacto en el panel admin</p>
      )}

      <footer className="mt-24 flex flex-col md:flex-row justify-between gap-4 font-mono text-[10px] tracking-[0.25em] uppercase text-bone/35">
        <span>© {new Date().getFullYear()} {name || "Athlete"}</span>
        <span>Athlete Identity</span>
      </footer>
    </section>
  );
}
