import { useEffect, useState } from "react";
import { useProfile } from "./store/profile";
import { Intro } from "./components/Intro";
import { Nav } from "./components/Nav";
import { Hero } from "./components/Hero";
import { About } from "./components/About";
import { Performance } from "./components/Performance";
import { Journey } from "./components/Journey";
import { Gallery } from "./components/Gallery";
import { InstagramSection } from "./components/InstagramSection";
import { Sponsors } from "./components/Sponsors";
import { NextRace } from "./components/NextRace";
import { Contact } from "./components/Contact";
import { AdminPanel } from "./components/admin/AdminPanel";
import { fullName } from "./components/ui/primitives";

const ADMIN_KEY = "ai.admin";

export default function App() {
  const { profile, ready } = useProfile();
  const [adminOpen, setAdminOpen] = useState(false);

  // El botón del panel se ve con datos demo, en desarrollo, o al abrir la página con #admin
  // (después queda recordado en este navegador). Los visitantes no lo ven.
  const [adminEnabled, setAdminEnabled] = useState(() => localStorage.getItem(ADMIN_KEY) === "1");
  useEffect(() => {
    const check = () => {
      if (window.location.hash === "#admin") {
        localStorage.setItem(ADMIN_KEY, "1");
        setAdminEnabled(true);
        setAdminOpen(true);
        history.replaceState({}, "", window.location.pathname + window.location.search);
      }
    };
    check();
    window.addEventListener("hashchange", check);
    return () => window.removeEventListener("hashchange", check);
  }, []);

  const name = fullName(profile.identity);
  useEffect(() => {
    document.title = name ? `${name} — Athlete Identity` : "Athlete Identity";
  }, [name]);

  if (!ready) return <div className="min-h-screen bg-ink" />;

  return (
    <>
      <Intro name={name} />
      <Nav onAdmin={() => setAdminOpen(true)} showAdmin={adminEnabled || profile.isDemo || import.meta.env.DEV} />
      <main>
        <Hero />
        <About />
        <Performance />
        <Journey />
        <Gallery />
        <InstagramSection />
        <Sponsors />
        <NextRace />
        <Contact />
      </main>
      {profile.isDemo && (
        <button
          onClick={() => setAdminOpen(true)}
          className="fixed bottom-4 left-4 z-40 rounded-full border border-amber-400/50 bg-ink/90 backdrop-blur px-4 py-2 font-mono text-[10px] tracking-[0.2em] uppercase text-amber-300 hover:bg-amber-400/10"
        >
          Datos de demostración · Editar
        </button>
      )}
      <AdminPanel open={adminOpen} onClose={() => setAdminOpen(false)} />
    </>
  );
}
