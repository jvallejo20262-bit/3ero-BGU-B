# VRC Training 3.0: auditoría y plan técnico

Reglas del encargo: no se reconstruye, no se borra nada que funcione, no se tocan Garmin Connect ni la importación .FIT, no se crean integraciones nuevas y no se inventan datos ni métricas.

## 1. Lo que ya existe y se conserva
| Parte | Estado |
|---|---|
| App | React Native con Expo 58 y TypeScript; se publica como PWA. Sirve para iPhone, Android y computadora con un solo código |
| Reglas deportivas | `src/dominio`, sin pantallas, con pruebas: carga (TSS), condición/fatiga/forma, umbrales, zonas, récords, .FIT, planes en PDF |
| Datos | Estado local que funciona sin señal y se sincroniza cada 20 s con Supabase |
| Permisos | En la base de datos, fila por fila. La app solo los refleja |
| Perfiles | Administración, entrenador, nutricionista y deportista; entrada solo por invitación |
| Módulos | Planificador por bloques, menús, tablero de rendimiento, mensajes, comunidad con fotos y actividades grupales, medallas |

## 2. Hallazgos de la auditoría
| Gravedad | Hallazgo | Estado |
|---|---|---|
| Alta | No había copias de seguridad propias | Corregido: copia diaria y semanal, 14 días |
| Alta | No se podía recuperar una contraseña | Corregido: código de un solo uso de la administración |
| Alta | El calendario mensual ignoraba las actividades libres y la segunda sesión del día | Corregido |
| Media | No se podían descargar ni borrar los datos propios | Corregido (borrado: deportistas; equipo: por la administración) |
| Media | El registro de acciones existía pero nadie podía verlo | Corregido |
| Media | Un fallo en una pantalla dejaba la app en blanco | Corregido |
| Media | La vista semanal no dejaba ir a otras semanas; la mensual solo a un mes de distancia | Corregido |
| Media | La app carga un solo club por cuenta | Fase 5 |
| Media | La sesión se guarda en el almacenamiento general del teléfono | Fase 7, al compilar la app nativa |
| Baja | 7 avisos en dependencias (`minimatch`, `domutils`, `css-what`). Vienen de la herramienta de compilación y de leer CSS dentro de un SVG, algo que la app no hace | Se actualizan con Expo en la Fase 7 |
| Baja | Tablas de la primera versión sin uso | Se dejan: borrarlas no aporta y exige permiso |

## 3. Arquitectura
Se mantiene. Un dato nuevo sigue siempre el mismo camino: tipo en la base de datos con su permiso de lectura y escritura, traductor en `src/dominio/sincronia.ts`, estado local y prueba de permisos. Lo pesado (recorridos, fotos) va en tablas aparte y se pide al abrirlo.

## 4. Fases
| Fase | Se añade | Depende de | Se conserva |
|---|---|---|---|
| 1. Base | Copias, contraseña, datos propios, registro, calendario | Hecha | Todo |
| 2. Diseño e inicio | Sistema visual 3.0, navegación, inicio con tarjetas que cada persona ordena | 1 | Pantallas y rutas actuales |
| 3. Deportista | Recovery (sueño, fatiga, 0 a 100 solo con datos suficientes), registro manual de actividades, comentarios y respuesta del entrenador, biblioteca de ejercicios, comidas con foto y fuera del plan, lista de compras, composición corporal, rendimiento por disciplina, Race Center | 2; tipos nuevos en la base | Planificador, tablero, .FIT y Garmin |
| 4. Comunidad | Publicaciones de deportistas, retos, grupos, reconocimientos, moderación, tarjetas para Instagram, niveles, respuestas e imágenes en mensajes | 3 | Comunidad y mensajes actuales |
| 5. Profesionales | Periodización, asignación a varios, historial de cambios, biblioteca de alimentos y recetas, varios clubes, asistencia, membresías sin cobro | 3 y 4 | Planificador y menús |
| 6. VRC AI | Asistente que lee solo datos autorizados y deja borradores para aprobar | Saldo en la API de Claude | Resumen por reglas |
| 7. Producción | Pruebas completas, rendimiento, seguridad | Todas | |

## 5. Límites que conviene saber
- **IA:** sin saldo en la API de Claude el asistente dirá que no está activado. No se simulan respuestas.
- **Avisos con la app cerrada:** en iPhone solo llegan con la PWA en la pantalla de inicio y piden un servicio de envío en el servidor.
- **Espacio:** el plan gratuito de Supabase da 500 MB de base de datos. Las fotos y, sobre todo, los videos obligarán a usar su almacén de archivos o un plan de pago.
- **Copias:** viven en el mismo Supabase. Protegen de un borrado o un error, no de perder el proyecto entero. Una copia externa exige el plan de pago o una descarga manual.
- **Recuperar contraseña por correo:** necesita un servicio de correo propio. Mientras tanto lo hace la administración; la persona ve un aviso en su cuenta y queda en el registro.
- **Datos de salud de menores:** antes de abrir a más clubes hace falta una revisión legal.

## 6. Registro de fases
### Fase 1, 2 de enero de 2027
- Base de datos: `0009_respaldo_y_cuenta.sql`, solo añade.
- Primera copia comprobada: 159 registros, 135 recorridos y 2 fotos, iguales antes y después de las pruebas.
- Pruebas automáticas de permisos, copias, recuperación y borrado; recorrido completo con un club ficticio en el servidor real, ya eliminado.

### Fases 2 y 3, 2 de enero de 2027
- Base de datos: `0010_deportista.sql` y `0011_fotos_ejercicio.sql`, solo añaden tipos de registro y la tabla de fotos privadas.
- Diseño: paleta grafito neutra y validada con daltonismo; inicio con portada sin caja, tarjetas que cada persona ordena u oculta, accesos rápidos y guía de datos que faltan.
- Recuperación: sueño, energía, estrés, cansancio, dolor, pulso y variabilidad. Índice de 0 a 100: 50 es el día normal de la persona, 20 puntos por desviación típica, promedio simple de 3 o más señales con 7 días previos. Sin esos datos no hay número.
- Entrenamiento: actividad manual, sesión guiada con cronómetro, comentarios con respuesta del entrenador y biblioteca de 38 ejercicios ampliable por el club.
- Nutrición: registro de comidas con foto privada, comentarios del nutricionista, historial de agua, lista de compras desde el plan y composición corporal con permisos.
- Rendimiento por disciplina: marcas (reloj), FTP por mes (95 % de 20 min), W/kg, SWOLF, metros por brazada, volumen y Epley en fuerza, comparación de periodos e informe CSV.
- Race Center: fases orientativas, lista de equipo, resultado y estimación de Riegel con rango y aviso cuando la distancia es lejana.
- Comprobado en el servidor real con un club ficticio, ya eliminado. Quedaron los mismos 159 registros, 135 recorridos y 2 fotos.
