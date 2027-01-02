# Servidor de VRC Training (Supabase)

Solo datos ficticios hasta tener la revisión legal de menores y salud.

- Proyecto **VRC Training**, plan gratuito, región us-east-1. Supabase puede pausar un proyecto gratuito sin uso durante una semana; se reactiva desde su panel.
- `migraciones/` ya está aplicado en orden (0001 a 0009). Un cambio es siempre un archivo nuevo.
- `funciones/activar` crea la cuenta cuando el código es válido. No pide sesión porque quien la llama aún no tiene cuenta: la base de datos comprueba el código.
- `publico.json` tiene la dirección y la llave **pública**; `npm run pwa` las usa. Con `node pwa/construir.mjs carpeta --local` sale una versión sin servidor.
- Para fundar un club hace falta un código de un solo uso; se guarda solo su huella, en `privado.fundacion`.
- Datos diarios: `registros` (de un deportista) y `registros_club`. Las tablas detalladas de 0001 (sesiones, recetas…) quedan para reportes; la app todavía no las usa.
- `sembrar.ts` crea un club ficticio; necesita `SUPABASE_URL` y `SUPABASE_SECRET_KEY` en la terminal.

La llave secreta nunca va en la app, en el repositorio ni en un chat.
- `funciones/leer-plan` lee un plan nutricional en PDF con la IA de Anthropic. Necesita el secreto `ANTHROPIC_API_KEY` en Edge Functions > Secrets y saldo en esa cuenta; sin él, la app avisa que no está activada. Solo responde al nutricionista asignado, hasta 20 veces por día, y no guarda el archivo. El plan gratuito corta a los 150 segundos.
  Mientras no haya saldo, `LECTURA_AUTOMATICA` en `src/dominio/pdf.ts` queda en `false`: el nutricionista copia las instrucciones, las usa con el PDF en su chat de Claude y pega la respuesta en la app. Con una llave válida y saldo, ponla en `true` y publica.
- Copias: `respaldo.copias`, cada día a las 08:17 UTC (recorridos y fotos, los domingos), con 14 días de historia. La app no puede abrirlas. Para recuperar una fila: `select f from respaldo.copias c, jsonb_array_elements(c.datos) f where c.tabla='registros' and c.hecha::date='AAAA-MM-DD'`.
