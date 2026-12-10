# NEXORA — Sitio web institucional

**Tecnología que impulsa los negocios.**

Sitio de una sola página, con todos los textos en español, para NEXORA Technology Group, construido con React, TypeScript, Vite, Tailwind CSS v4 y Motion.

## Cómo ejecutarlo

```bash
cd nexora
npm install
npm run dev       # desarrollo en http://localhost:5173
npm run build     # versión de producción en dist/
npm run preview   # ver la versión de producción
```

## Versión en un solo archivo HTML

`NEXORA.html` contiene todo el sitio (código, estilos y tipografías) en un solo archivo: se abre con doble clic, sin instalar nada.
Para volver a generarlo después de un cambio: `npm run build:html` y copia `dist-html/index.html`.

## Formulario de contacto

El formulario **no simula envíos**. Mientras no exista un backend, muestra un aviso claro de que el mensaje no se envió.

Para conectarlo, crea un archivo `.env` (ver `.env.example`):

```
VITE_CONTACT_ENDPOINT=https://tu-servidor.com/api/contact
```

El sitio enviará un `POST` con JSON:
`name, company, email, phone, interest, message, source, submittedAt`.
Una respuesta `2xx` se muestra como enviado; cualquier otra, como error.

## Logotipo

El isotipo se tomó **directamente de los vectores** de `NEXORA-Propuesta-Logo-v1.pdf` (Propuesta v1.0, pendiente de aprobación) y está en un solo archivo:

- `src/components/brand/Isotype.tsx` — geometría (retícula 100 × 96) y colores oficiales por versión.
- `src/components/brand/Logo.tsx` — logotipo horizontal (con o sin descriptor).

Cuando se apruebe el arte final, basta con actualizar `ISOTYPE_PIECES` en `Isotype.tsx`: todo el sitio (incluida la animación del hero), el favicon y la imagen para redes se basan en esa geometría (`public/favicon.svg` y `public/og-image.png` deben regenerarse).

## Estructura

```
src/
  sections/      Hero, Intro, Solutions, Products, ConnectedIntelligence, Why, About, Contact
  components/    Navbar, Footer, brand/, hero/, products/, ui/
  data/          content.ts — todos los textos del sitio
  animations/    curvas y variantes de movimiento compartidas
  lib/           scroll suave, envío del formulario, utilidades
  styles/        index.css — tokens de marca (colores, tipografías)
public/          favicon, imagen Open Graph, robots.txt, sitemap.xml
```

## Notas

- Paleta y tipografías (Sora / Inter) según el manual de marca 1.0. Las fuentes se sirven desde el propio sitio.
- Respeta `prefers-reduced-motion`: sin animaciones ni scroll suave cuando el usuario lo pide.
- Los productos se muestran como **Coming Soon** y sus interfaces son conceptos con datos ilustrativos.
- No se muestran clientes, cifras, años de experiencia ni reconocimientos.
- Las redes sociales del footer son marcadores sin enlace hasta tener perfiles reales.
- El dominio usado en SEO es `https://nexora.com/` (cámbialo en `index.html`, `robots.txt` y `sitemap.xml` si es otro).
