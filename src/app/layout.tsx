import type { Metadata } from "next";
import { Anek_Bangla, Hind_Siliguri } from "next/font/google";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { SiteMotion } from "@/components/site-motion";
import { site, publicOrigin } from "@/config/site";
import "./globals.css";
import "./home.css";
import "./pages.css";
// Both families are drawn for Bengali and Latin together, so the two languages share one voice.
// Only the Latin files are preloaded; Bengali files load on pages that contain Bengali text.
const display = Anek_Bangla({ subsets: ["latin"], variable: "--font-display", display: "swap" });
const text = Hind_Siliguri({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-text", display: "swap" });
export const metadata: Metadata = {
  metadataBase: new URL(publicOrigin || "http://localhost:3000"),
  title: { default: "Mirror Metrics | Research that reflects reality", template: "%s | Mirror Metrics" },
  description: site.description,
  robots: { index: !!publicOrigin, follow: !!publicOrigin },
  openGraph: { title: site.shortName, description: site.description, siteName: site.shortName, locale: "en_GB", type: "website", images: [{ url: "/opengraph-image.png", width: 1200, height: 630 }] },
  twitter: { card: "summary_large_image" },
  icons: { icon: "/icon.png", apple: "/apple-icon.png" },
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" data-scroll-behavior="smooth" className={`${display.variable} ${text.variable}`}><body id="top"><a className="skip-link" href="#main-content">Skip to content</a><Header /><main id="main-content" tabIndex={-1}>{children}</main><Footer /><SiteMotion /><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "Organization", name: site.name, description: site.description, areaServed: { "@type": "Country", name: "Bangladesh" }, ...(publicOrigin ? { url: publicOrigin } : {}) }).replace(/</g, "\\u003c") }} /></body></html>;
}
