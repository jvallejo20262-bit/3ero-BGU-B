# Servidor de VRC Training (Supabase)

Solo datos ficticios hasta tener la revisión legal de menores y salud.

1. Crear un proyecto en Supabase con la cuenta del club.
2. Aplicar en orden `migraciones/0001_esquema.sql` y `migraciones/0002_perfiles.sql`.
3. Cargar personas ficticias, desde `app/`:
   `SUPABASE_URL=… SUPABASE_SECRET_KEY=… node servidor/sembrar.ts`
   Crea un club de prueba con administradora, entrenadora, nutricionista y dos deportistas, y muestra una contraseña al azar por persona, una sola vez. No se puede ejecutar dos veces sobre las mismas cuentas.
4. En `app/.env.local` (no se sube al repositorio):
   `EXPO_PUBLIC_SUPABASE_URL=…` y `EXPO_PUBLIC_SUPABASE_KEY=…` con la llave **pública**.
   Con esas dos variables la app deja de usar la demostración.

La llave secreta nunca va en la app, en el repositorio ni en un chat.
