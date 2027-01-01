# VRC Training 2.0: auditoría y estrategia

Estado al 1 de enero de 2027. Amplía `VRC-TRAINING-MIGRACION.md`, que detalla permisos, menores e integraciones.

## 1. Conclusión
La versión actual es un buen prototipo, pero no puede convertirse en el producto final añadiendo pantallas. Le faltan servidor, cuentas y app nativa. Para la 2.0 conviene **una app nueva en React Native con Expo**, que reutilice las reglas, los textos, las fotos y los datos de ejemplo de la demo. La demo sigue disponible como referencia hasta que la nueva la supere.

## 2. Qué hay hoy
| Tema | Hallazgo |
|---|---|
| Tecnología | Un solo archivo HTML de 284 KB con JavaScript propio, sin framework, sin dependencias instaladas y sin proceso de compilación |
| Tamaño | 20 pantallas, 28 paneles, 79 acciones y 7,3 MB de fotos y láminas |
| Servicios externos | Google Fonts y el lector de PDF de cdnjs |
| Datos | Un único objeto en `localStorage`; los archivos de planes, en IndexedDB |
| Pruebas | El repositorio no incluye ninguna. Las que usé viven fuera de él |
| Repositorio | Comparte espacio con la web de la Feria Mañana Deportiva y otras ramas de video; el historial pesa 589 MB |

## 3. Problemas, por gravedad
1. **Sin autenticación.** Cualquiera entra como deportista, entrenador o nutricionista. Los códigos de invitación no protegen nada.
2. **Sin separación real entre clubes.** Se filtra en pantalla, pero todos los datos están en el mismo navegador.
3. **Datos de salud sin cifrar** en el navegador. No debe usarse con personas reales.
4. **Lector de PDF vulnerable (CVE-2024-4367).** pdf.js 3.11 permitía que un PDF preparado ejecutara código. **Corregido en esta rama** al desactivar esa función. En la 2.0 se usará una versión actual incluida en la app.
5. **Límite de espacio.** Ocho deportistas ocupan 0,56 MB y los navegadores suelen permitir unos 5 MB: el máximo ronda los 70 deportistas, menos con historial.
6. **Rendimiento justo.** Cada toque redibuja la pantalla completa. Con un procesador 4 veces más lento tarda de 24 a 75 ms; un movimiento fluido necesita menos de 16 ms.
7. **Mantenimiento difícil.** Diseño, datos y lógica conviven en un archivo, y añadir un deporte obliga a tocar varias partes.

## 4. Qué funciona y qué es simulado
| Funciona en la demo | Simulado o incompleto |
|---|---|
| Planificador por bloques, calendario, copiar y mover sesiones | Datos de reloj (marcados como ejemplo) |
| Sesión guiada y registro de esfuerzo | Asistente: reglas simples, sin IA |
| Plan nutricional, archivos PDF y fotos, alergias, lista de compras | Mensajes: solo dentro del mismo navegador |
| Importación GPX y TCX con detección de duplicados | Garmin, Strava y Apple Watch: sin conexión |
| Medallas, retos, objetivos, clubes y grupos | Comunidad: solo ranking y retos del club |

## 5. Qué se reutiliza
- **Reglas:** rango habitual de cada señal, carga semanal, racha con descansos, cumplimiento, récords, alergias y duplicados.
- **Contenido:** entrenamientos por bloques, biblioteca de ejercicios, comidas, láminas y fotos con licencia.
- **Datos:** la demo podrá exportarse e importarse en la 2.0. No se borra nada.

No se reutilizan la interfaz, la navegación ni el guardado.

## 6. Arquitectura propuesta
| Parte | Elección | Motivo |
|---|---|---|
| App | React Native + Expo, TypeScript | Una base de código para iPhone y Android con componentes nativos reales |
| Movimiento y gráficos | Reanimated y Skia | Animaciones y gráficos dibujados por el teléfono |
| Datos sin conexión | SQLite en el teléfono y cola de envío | Se puede entrenar sin señal |
| Servidor | PostgreSQL con Supabase | Cuentas, archivos, tiempo real y permisos por fila |
| Reglas deportivas | Paquete TypeScript aparte, con pruebas | Las usan la app y el servidor |
| Panel profesional | Web para pantalla grande, con el mismo servidor | Planificar una semana es más cómodo en computadora |

**Alternativas descartadas:** Swift y Kotlin por separado duplican el trabajo; Flutter impide reutilizar las reglas ya escritas; empaquetar la web actual no daría una app nativa.

### Añadir un deporte sin reconstruir
Cada deporte será una ficha de configuración: nombre, icono, fotos, métricas, unidades, zonas y tipos de bloque. Las pantallas leen esa ficha. Trail running o funcional se agregan como datos, no como código nuevo.

### Modelo de datos base
`club` → `membresia` (persona, rol, grupo) → `deportista` → `plan`, `sesion`, `bloque`, `actividad`, `comida`, `medicion`, `mensaje`, `logro`. Toda tabla lleva su club; toda medición lleva su origen (manual, archivo o dispositivo) y su fecha.

## 7. Fases
| Fase | Entrega | Necesita de ti |
|---|---|---|
| 0. Auditoría | Este documento y la corrección del lector de PDF | Hecho |
| 1. Base | App Expo, sistema visual 2.0, navegación, reglas con pruebas y datos de ejemplo | El texto completo de tu brief |
| 2. Deportista | Hoy, entrenar, calendario, progreso y nutrición, también sin conexión | Revisar cada entrega |
| 3. Servidor | Cuentas, clubes separados, permisos y copias de seguridad | Autorización y cuenta de Supabase |
| 4. Profesionales | Entrenador y nutricionista, en app y web | Probar con un profesional real |
| 5. Comunidad e IA | Actividades, retos y asistente con límites de seguridad | Clave del servicio de IA y presupuesto |
| 6. Dispositivos | Apple Health, Health Connect, Garmin y Strava | Cuentas y aprobaciones de cada programa |
| 7. Piloto y tiendas | Pruebas en teléfonos y publicación | Cuentas de desarrollador de Apple y Google, revisión legal |

Instalar la app en un iPhone y publicarla exige una cuenta de desarrollador de Apple.
