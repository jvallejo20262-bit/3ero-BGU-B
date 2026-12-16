import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// base "./" para que el build funcione desde cualquier carpeta o hosting estático.
export default defineConfig({ plugins: [react()], base: "./" });
