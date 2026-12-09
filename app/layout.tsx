import type { Metadata } from "next";
import { getContent } from "@/lib/storage";
import "./globals.css";

export async function generateMetadata(): Promise<Metadata> {
  const c = await getContent();
  return { title: c.seo.title, description: c.seo.description, openGraph: { title: c.seo.title, description: c.seo.description, images: c.hero.image ? [c.hero.image] : [] } };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const c = await getContent();
  const vars = {
    "--bg": c.colors.bg,
    "--surface": c.colors.surface,
    "--text": c.colors.text,
    "--primary": c.colors.primary,
    "--accent": c.colors.accent,
    "--dark": c.colors.dark,
  } as React.CSSProperties;
  return (
    <html lang="lv" style={vars}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Alfa+Slab+One&family=Public+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
      </head>
      <body>{children}</body>
    </html>
  );
}
