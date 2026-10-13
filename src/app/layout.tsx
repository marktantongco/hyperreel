import type { Metadata, Viewport } from "next";
import "@fontsource-variable/space-grotesk";
import "@fontsource-variable/jetbrains-mono";
import "./globals.css";

export const metadata: Metadata = {
  title: "HYPERREEL — Pixels That Misbehave",
  description:
    "A motion studio for the chronically online. Scroll the site, type your name, and the studio renders your own cut — live, in your browser.",
  keywords: [
    "motion studio",
    "3D",
    "GenZ",
    "Remotion",
    "GSAP",
    "react-three-fiber",
    "kinetic type",
  ],
  authors: [{ name: "HYPERREEL" }],
  openGraph: {
    title: "HYPERREEL — Pixels That Misbehave",
    description:
      "A motion studio for the chronically online. Render your own cut, live in the browser.",
    siteName: "HYPERREEL",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#0a0a0e",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="antialiased bg-bg text-ink">{children}</body>
    </html>
  );
}
