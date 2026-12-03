import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin", "vietnamese"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Waka-TRACE — Coding Activity Cards & Studio",
  description:
    "Telemetry Render & Activity Coding Engine — customizable WakaTime and Wakapi SVG & live cards for GitHub READMEs and websites, by LianHarman(LienThuan04).",
  authors: [{ name: "LianHarman(LienThuan04)" }],
  openGraph: {
    title: "Waka-TRACE — Coding Activity Cards & Studio",
    description:
      "Telemetry Render & Activity Coding Engine — customizable WakaTime and Wakapi SVG & live cards for GitHub READMEs and websites, by LianHarman(LienThuan04).",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={inter.variable}>
      <body>{children}</body>
    </html>
  );
}
