# VRC Training 2.0 · Registro

Aplicación nueva en React Native y Expo. La demo anterior (`../vrc-training.html`) sigue intacta.

## Cómo abrirla

- `npm install` y `npx expo start`. Con un teléfono: un cliente de desarrollo o Expo Go si admite la versión de Expo.
- `npm run tipos` revisa tipos. `npm run prueba` prueba reglas y permisos. `npm run vista` genera una **vista previa web, solo para revisar**: el producto es la app nativa.

## Decisiones

| Decisión | Motivo |
|---|---|
| Carpeta nueva `app/`, sin tocar la demo | No se pierde nada y se puede volver atrás |
| React Native + Expo + TypeScript | Una base para iPhone y Android con GPS, salud y avisos nativos |
| El rol nunca se elige al entrar | Lo entrega el servicio de acceso (`src/servicios/acceso.ts`); quien tiene varios cambia desde su cuenta |
| Permisos en PostgreSQL (RLS), no solo en pantalla | `servidor/migraciones/0001_esquema.sql`, con pruebas; aún sin desplegar |
| «Pista» de tres carriles y «señales en rango» | Muestra cumplimiento y rango personal sin inventar una puntuación de recuperación |
| Carga = minutos × esfuerzo percibido (Foster) | Método conocido y explicado en «Cómo se lee» |
| La administración no ve salud, nutrición ni mensajes | Mínimo dato necesario |
| Resumen diario por reglas, rotulado así | VRC AI aún no existe |
| Retos y rachas solo cuentan lo planificado, con descansos | No premiar entrenar de más |
| Animación de entrada propia en tarjetas | La de Reanimated en web las sacaba del flujo y se montaban |

## Estado de las funciones

**Implementada y verificada** quiere decir probada en navegador a 360, 390 y 1280 px con datos ficticios locales. Falta probar en teléfonos.

| Función | Estado |
|---|---|
| Acceso con correo y contraseña, error, cierre, sesión recordada | Implementada y verificada con cuentas de demostración |
| Rol automático y cambio entre roles propios | Implementada y verificada (local) |
| Recuperar contraseña, correo de invitación | Pendiente de desarrollo (necesita servidor) |
| Inicio del deportista, avisos, registro diario, agua, comidas | Implementada y verificada (local) |
| Semana, mes, historial, detalle por fases, registrar, plan frente a realidad | Implementada y verificada (local) |
| Comunidad: me gusta, comentarios, reto del club | Implementada y verificada (local). Publicar y moderar: pendiente |
| Progreso, medallas, marcas | Implementada y verificada (local) |
| Entrenador: avisos, hoy, matriz semanal, ficha | Implementada y verificada (local) |
| Nutricionista: comidas, alergias, hidratación, solicitudes, ficha | Implementada y verificada (local) |
| Administración: identidad, personas, grupos, invitaciones anotadas | Implementada y verificada (local) |
| Mensajes entre deportista y profesional | Implementada y verificada (local, un solo equipo) |
| Esquema de datos y permisos por club y rol | Probado en PostgreSQL local; pendiente de desplegar |
| Constructor de sesiones y de planes en 2.0 | Pendiente de desarrollo (existe en la demo anterior) |
| GPS en directo, avisos push, VRC AI, subir fotos | Pendiente de desarrollo |
| Apple Salud, Health Connect, Garmin, Strava, Polar, COROS, Suunto | Pendiente de aprobación del proveedor; la app no finge conexiones |

## Dependencias pendientes

1. Autorización para crear el servidor (Supabase u otro) y elegir región de datos.
2. Cuentas de desarrollador de Apple y de Google, a nombre del club o de la empresa.
3. Revisión legal del consentimiento de menores y de datos de salud antes de usar datos reales.
4. Solicitudes de acceso a cada proveedor de relojes.
5. Traducciones: los textos están en español dentro de las pantallas; falta extraerlos a un archivo de idioma.

## Archivos

- `src/dominio` reglas sin interfaz · `src/datos` datos ficticios · `src/estado` estado local · `src/servicios` acceso
- `src/ui` tema, componentes y gráficos · `src/pantallas` pantallas · `servidor` base de datos · `pruebas` pruebas
