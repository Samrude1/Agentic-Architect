import type { Metadata } from "next";
import { Inter, Geist_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Agentic Architect",
    template: "%s | Agentic Architect",
  },
  description: "Tekoälyavusteinen fullstack-kehitysalusta ja arkkitehtuurityöpöytä",
  openGraph: {
    title: "Agentic Architect",
    description: "Tekoälyavusteinen fullstack-kehitysalusta ja arkkitehtuurityöpöytä",
    type: "website",
    locale: "fi_FI",
    siteName: "Agentic Architect",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="fi"
      className={`${inter.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans">{children}</body>
    </html>
  );
}
