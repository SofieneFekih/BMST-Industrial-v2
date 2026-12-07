import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "node:path";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  define: mode === "local" ? {
    "import.meta.env.VITE_SUPABASE_URL": JSON.stringify(""),
    "import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY": JSON.stringify(""),
    "import.meta.env.VITE_SUPABASE_ANON_KEY": JSON.stringify(""),
  } : {},
  server: {
    // The dev server is for this machine only; avoid exposing the admin preview
    // and local test data to the surrounding network by default.
    host: "127.0.0.1",
    port: 8080,
  },
  plugins: [react()].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(process.cwd(), "src"),
    },
  },
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: "react-vendor", test: /node_modules\/(?:react|react-dom|react-router|react-router-dom|scheduler)\// },
            { name: "motion-vendor", test: /node_modules\/framer-motion\// },
            { name: "supabase-vendor", test: /node_modules\/@supabase\// },
          ],
        },
      },
    },
  },
}));
