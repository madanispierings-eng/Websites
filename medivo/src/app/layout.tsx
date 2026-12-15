import type { Metadata, Viewport } from "next";
import { Caveat, Fraunces, Inter } from "next/font/google";
import { NavTracker } from "@/components/back-button";
import { SiteAnalytics } from "@/components/site-analytics";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { siteUrl } from "@/lib/env";
import { site } from "@/lib/site";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
const caveat = Caveat({ subsets: ["latin"], variable: "--font-caveat", display: "swap", weight: ["600"] });
// Editorial display serif, used for section headings on the marketing pages.
const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces", display: "swap", axes: ["opsz"] });

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "MijnMedivo · Oefententamens en oude tentamenvragen Geneeskunde Leiden", template: "%s · MijnMedivo" },
  description: site.description,
  applicationName: "MijnMedivo",
  openGraph: {
    type: "website",
    locale: "nl_NL",
    siteName: "MijnMedivo",
    title: "MijnMedivo · Oefententamens en oude tentamenvragen Geneeskunde Leiden",
    description: site.description,
    images: [{ url: "/images/leiden-universiteit.webp", width: 1600, height: 1066, alt: "Universiteitsgebouw in Leiden" }],
  },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = { themeColor: "#ffffff", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="nl" className={`${inter.variable} ${caveat.variable} ${fraunces.variable}`}>
      <body className="flex min-h-dvh flex-col font-sans">
        <NavTracker />
        <SiteHeader />
        {children}
        <SiteFooter />
        <SiteAnalytics />
      </body>
    </html>
  );
}
