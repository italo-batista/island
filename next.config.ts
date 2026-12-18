import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const nextConfig: NextConfig = {
  // FR-002: canonical URLs have no trailing slash; "/pt/about/" redirects to "/pt/about".
  trailingSlash: false,
  experimental: {
    // FR-007: a real 404 document for URLs outside the [locale] tree (e.g. /fr/about).
    globalNotFound: true,
  },
};

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");
export default withNextIntl(nextConfig);
