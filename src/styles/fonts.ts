import { Inter } from "next/font/google";

// Self-hosted at build time by next/font: no third-party request at runtime (research.md R10).
export const sans = Inter({ subsets: ["latin"], display: "swap", variable: "--font-sans" });
