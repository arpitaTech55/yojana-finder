import {defineConfig} from "vite";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
import {viteSingleFile} from "vite-plugin-singlefile";
export default defineConfig({root:"web",plugins:[react(),tailwind(),viteSingleFile()],build:{outDir:"../docs",emptyOutDir:true}});
