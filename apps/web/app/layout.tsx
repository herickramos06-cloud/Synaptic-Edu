import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import "@repo/ui/styles.css";
import "./globals.css";
import { BRAND } from "../lib/brand";
import { LearningProvider } from "../lib/learning";

const display = Space_Grotesk({ subsets: ["latin"], variable: "--font-display", display: "swap" });
const body = Inter({ subsets: ["latin"], variable: "--font-body", display: "swap" });

export const metadata: Metadata = {
  title: `${BRAND.name} — ${BRAND.tagline}`,
  description: BRAND.description,
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0d0d1a",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    // Las variables de las fuentes van en <html> porque los tokens de diseño se definen en :root.
    <html lang="es" className={`${display.variable} ${body.variable}`}>
      <body>
        <LearningProvider>{children}</LearningProvider>
      </body>
    </html>
  );
}
