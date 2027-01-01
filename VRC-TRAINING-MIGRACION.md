# VRC Training: de la demo a una app nativa

Propuesta para autorizar. Nada de este documento se ha ejecutado.

## Dónde estamos
La demo es una página web sin servidor. Los datos viven en el navegador de cada persona, no hay cuentas ni contraseñas y los clubes se separan solo en la interfaz. Sirve para validar el diseño y los flujos. **No debe usarse con datos de salud reales.**

## Camino propuesto
| Etapa | Qué se hace | Qué cambia para ti |
|---|---|---|
| 1. Servidor | Cuentas, base de datos por club, permisos por rol, copias de seguridad | Los datos se comparten entre equipos y personas |
| 2. App | React Native (Expo) para iPhone y Android, reutilizando reglas, textos, colores y fotos de la demo | Se instala desde las tiendas; gestos, vibración y avisos nativos |
| 3. Relojes | Apple Health, Garmin y Strava | Los datos llegan solos, con su origen marcado |
| 4. Piloto | Un club, adultos primero; menores solo con el consentimiento de su representante | Ajustes antes de abrirla a más clubes |

## Decisiones sensibles que necesitan tu aprobación
1. Inicio de sesión: correo con enlace, Google y Apple. Los códigos de invitación se mantienen.
2. Base de datos: PostgreSQL con reglas por fila. Cada registro lleva su club y el servidor rechaza cualquier lectura de otro club.
3. Permisos: el entrenador edita entrenamientos, el nutricionista edita comidas, el deportista registra lo suyo.
4. Menores: autorización del representante, acceso del representante a las conversaciones y borrado de datos a pedido.
5. Revisión legal de protección de datos de salud en cada país donde opere.

## Requisitos de las integraciones
- **Apple Watch (HealthKit):** app nativa, cuenta de desarrollador de Apple, permiso de HealthKit y autorización dato por dato. Una página web no puede leerlo.
- **Garmin Connect:** solicitud aprobada en su programa de desarrolladores, credenciales guardadas en el servidor y permiso de cada deportista.
- **Strava:** aplicación registrada, inicio de sesión OAuth, avisos de actividad y cumplimiento de sus reglas sobre mostrar datos a terceros.
- **Duplicados:** comparar hora de inicio, duración y distancia, como ya hace la importación de archivos de la demo.

Las condiciones y costos de cada programa cambian: hay que confirmarlos en sus sitios oficiales antes de contratar.

## Pendiente fuera de la demo
Avisos al teléfono, sincronización entre equipos, modo sin conexión completo, mensajes en tiempo real, asistente con IA, desbloqueo de medallas validado en el servidor y pruebas en teléfonos reales con lectores de pantalla.
