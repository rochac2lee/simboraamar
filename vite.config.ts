// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

const weddingDomain = process.env.WEDDING_DOMAIN?.trim();

/** Hosts permitidos no `vite dev` (Traefik repassa Host diferente de localhost). */
const devAllowedHosts = [
  "localhost",
  "127.0.0.1",
  "simboraamar.veloxtech.local",
  ...(weddingDomain && weddingDomain !== "simboraamar.veloxtech.local" ? [weddingDomain] : []),
];

const traefikHmr = weddingDomain
  ? {
      host: weddingDomain,
      clientPort: 80,
      protocol: "ws" as const,
    }
  : undefined;

export default defineConfig({
  nitro: {
    preset: "node-server",
  },
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
  vite: {
    server: {
      host: true,
      allowedHosts: devAllowedHosts,
      hmr: traefikHmr,
      watch: process.env.DOCKER === "true"
        ? { usePolling: true, interval: 300 }
        : undefined,
    },
    preview: {
      allowedHosts: devAllowedHosts,
    },
  },
});
