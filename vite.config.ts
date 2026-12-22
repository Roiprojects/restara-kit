import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const port = env.PORT ? Number(env.PORT) : undefined;
  const allowedHosts = env.ALLOWED_HOSTS
    ? env.ALLOWED_HOSTS.split(",")
        .map((host) => host.trim())
        .filter(Boolean)
    : [];

  return {
    server: {
      host: "::",
      ...(port ? { port, strictPort: true } : {}),
      allowedHosts,
    },
    preview: {
      host: "::",
      ...(port ? { port, strictPort: true } : {}),
      allowedHosts,
    },
    plugins: [react(), mode === "development" && componentTagger()].filter(Boolean),
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
    },
  };
});
