# VRC Training 2.0 · Registro

Aplicación nueva en React Native y Expo, que también se instala desde el navegador (PWA). La demo anterior (`../vrc-training.html`) sigue intacta.

## Cómo abrirla

- `npm install` y `npx expo start`. Con un teléfono: un cliente de desarrollo o Expo Go si admite la versión de Expo.
- `npm run tipos` revisa tipos. `npm run prueba` prueba reglas y permisos. `npm run pwa` genera en `../vrc` la app instalable que sirve GitHub Pages.

## Decisiones

| Decisión | Motivo |
|---|---|
| Carpeta nueva `app/`, sin tocar la demo | No se pierde nada y se puede volver atrás |
| React Native + Expo + TypeScript | Una base para iPhone y Android con GPS, salud y avisos nativos |
| El rol nunca se elige al entrar | Lo entrega el servicio de acceso (`src/servicios/acceso.ts`); quien tiene varios cambia desde su cuenta |
| Permisos en PostgreSQL (RLS), no solo en pantalla | `servidor/migraciones/0001_esquema.sql`, con pruebas; desplegado |
| «Pista» de tres carriles y «señales en rango» | Muestra cumplimiento y rango personal sin inventar una puntuación de recuperación |
| Carga = minutos × esfuerzo percibido (Foster) | Método conocido y explicado en «Cómo se lee» |
| La administración no ve salud, nutrición ni mensajes | Mínimo dato necesario |
| Resumen diario por reglas, rotulado así | VRC AI aún no existe |
| Retos y rachas solo cuentan lo planificado, con descansos | No premiar entrenar de más |
| Animación de entrada propia en tarjetas | La de Reanimated en web las sacaba del flujo y se montaban |

## Estado de las funciones

**Implementada y verificada** quiere decir probada en navegador a 360, 390 y 1280 px. Falta probar en teléfonos.

| Función | Estado |
|---|---|
| Acceso con correo y contraseña, error, cierre, sesión recordada | Implementada y verificada (local) |
| Rol automático y cambio entre roles propios (quien recibe dos roles) | Implementada y verificada (local) |
| Recuperar contraseña, correo de invitación | Pendiente: necesita un servicio de correo propio; el incluido en Supabase solo escribe al equipo del proyecto |
| Inicio del deportista, avisos, registro diario, agua, comidas | Implementada y verificada (local) |
| Semana, mes, historial, detalle por fases, registrar, plan frente a realidad | Implementada y verificada (local) |
| Comunidad: me gusta, comentarios, reto del club | Implementada y verificada (local). Publicar: administración y profesionales. Moderar: pendiente |
| Progreso, medallas, marcas | Implementada y verificada (local) |
| Entrenador: avisos, hoy, matriz semanal, ficha | Implementada y verificada (local) |
| Nutricionista: comidas, alergias, hidratación, solicitudes, ficha | Implementada y verificada (local) |
| Administración: identidad, personas, grupos | Implementada y verificada (local) |
| Mensajes entre deportista y profesional | Implementada y verificada entre teléfonos distintos |
| Esquema de datos y permisos por club y rol | Desplegado en Supabase y probado por rol |
| Crear perfiles: administrador (cualquier rol) y entrenador (solo deportistas), código de un solo uso, activar con contraseña propia, renovar, anular, pausar, asignar entrenador | Implementada y verificada (local) |
| Editar el propio perfil | Implementada y verificada (local) |
| Lo mismo contra Supabase (`src/servicios/servidor.ts`) | Implementada y verificada contra el proyecto real con personas ficticias, ya borradas |
| Planificar la semana de cada deportista: biblioteca, sesión propia por fases, borrador, publicar, duplicar, copiar a otra semana o persona, competencia | Implementada y verificada (local) |
| Planificar por vatios, ritmo, pulso y cadencia (valor o % del umbral); TSS, rTSS, sTSS y hrTSS previstos, ajuste de minutos y meta semanal | Implementada y verificada. Es una previsión desde los umbrales que escribe el entrenador; en `src/dominio/carga.ts` |
| Plan nutricional desde un PDF con IA: borrador por día y comida, metas, avisos y valores estimados marcados | Implementada. Pantallas, permisos y publicación verificados con una lectura simulada; falta probar la lectura real, que necesita la llave de la IA |
| Plan en PDF leído en el chat de Claude del nutricionista y pegado en la app, sin llave ni saldo | Implementada y activa. Recorrido completo verificado contra el servidor con datos ficticios |
| Foto automática por comida: la elige la IA al leer el PDF o la app por nombre e ingredientes; el nutricionista puede cambiarla | Implementada y verificada con lectura simulada. Son 74 fotos de referencia en `src/dominio/platos.ts` |
| Plan nutricional de cada deportista: metas, alergias, biblioteca, comida propia, porciones, copiar días, borrador, publicar | Implementada y verificada (local) |
| PWA: instalar, abrir sin conexión y actualizarse sola conservando los datos | Implementada y verificada en Chromium; falta en iPhone y Android reales |
| Planes, registros, mensajes y publicaciones entre teléfonos distintos | Implementada y verificada con cuatro navegadores separados contra el servidor: llega en unos 20 s, guarda sin señal y envía al volver |
| GPS en directo, avisos push, VRC AI, subir fotos | Pendiente de desarrollo |
| Apple Salud, Health Connect, Garmin, Strava, Polar, COROS, Suunto | Pendiente de aprobación del proveedor; la app no finge conexiones |

## Cómo funcionan los perfiles

1. El administrador o el entrenador crea el perfil y recibe un código. Solo se guarda su huella.
2. La persona entra por «Tengo una invitación», escribe correo y código y crea su contraseña.
3. Sin código vigente para ese mismo correo, el servidor rechaza cualquier registro.
4. Un menor exige el correo de su representante. El consentimiento legal sigue pendiente.
5. Un perfil nuevo no trae datos inventados: se ve «Faltan datos» y «Sin plan».

Sin servidor, las contraseñas se guardan en el equipo con PBKDF2; con servidor las gestiona Supabase Auth.

## Sin demostración

Se quitaron las cuentas, personas y registros de ejemplo. La primera vez, quien administra crea su club y su contraseña. No hay contraseñas de fábrica: el repositorio es público.

Las actualizaciones se buscan al abrir y al volver a la app, y se aplican al abrir o en segundo plano. Nunca con una ventana de edición abierta.

## Dependencias pendientes

1. Hecho: servidor conectado, **solo con datos ficticios**. Detalles en `servidor/LEEME.md`. Falta la pantalla para que el deportista comparta su calendario con nutrición (el permiso ya existe en la base).
2. Cuentas de desarrollador de Apple y de Google, a nombre del club o de la empresa.
3. Revisión legal del consentimiento de menores y de datos de salud antes de usar datos reales.
4. Solicitudes de acceso a cada proveedor de relojes.
5. Traducciones: los textos están en español dentro de las pantallas; falta extraerlos a un archivo de idioma.

## Archivos

- `src/dominio` reglas sin interfaz · `src/datos` biblioteca de sesiones y recetas · `src/estado` estado local · `src/servicios` acceso, planes y sincronía
- `src/ui` tema, componentes y gráficos · `src/pantallas` pantallas · `pwa` instalación y actualizaciones · `servidor` base de datos · `pruebas` pruebas
