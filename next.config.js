import { join, dirname } from "path";
import { fileURLToPath } from "url";
import { createJiti } from "jiti";
import createNextIntlPlugin from "next-intl/plugin";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const jiti = createJiti(__filename);

const { env } = await jiti.import("./env");
const headers = await jiti.import("./config/headers", { default: true });
const redirects = await jiti.import("./config/redirects", { default: true });

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "rubin.canto.com",
      },
    ],
    minimumCacheTTL: env.NEXT_IMAGE_MINIMUM_CACHE_TTL,
    // 75 is the default, 90 is for tour backdrops; any other is refused
    qualities: [75, 90],
  },
  headers,
  redirects,
  cacheMaxMemorySize: 0,
  // these two keep `next dev` from writing an AGENTS.md; CLAUDE.md is ours
  agentRules: false,
  experimental: {
    agentUpgrade: false,
    // Compiles the server and the browser code in separate processes, which
    // each fetch the font CSS. Google's answers vary, and unless both get the
    // same one, the pages name a font class that the stylesheet doesn't have.
    webpackBuildWorker: false,
  },
  compiler: {
    // Enables the styled-components SWC transform
    styledComponents: {
      ssr: true,
    },
  },
  sassOptions: {
    loadPaths: [
      join(__dirname, "node_modules"),
      join(__dirname, "styles"),
      join(__dirname, "components"),
    ],
  },
};

const withNextIntl = createNextIntlPlugin("./lib/i18n/request.ts");
export default withNextIntl(nextConfig);
