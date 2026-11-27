import type { Metadata } from "next";
import { Open_Sans, Raleway } from "next/font/google";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { SiteMotion } from "@/components/site-motion";
import { site, publicOrigin } from "@/config/site";
import "./globals.css";
import "./motion.css";
const sans = Open_Sans({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const serif = Raleway({ subsets: ["latin"], variable: "--font-heading", display: "swap" });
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
  return <html lang="en" data-scroll-behavior="smooth" className={`${sans.variable} ${serif.variable}`}><body id="top"><div className="site-bg-flow" aria-hidden="true"><div className="site-bg-parallax site-bg-parallax-1"><div className="site-bg-stream site-bg-stream-1" /></div><div className="site-bg-parallax site-bg-parallax-2"><div className="site-bg-stream site-bg-stream-2"><svg className="site-bg-wave-tile" viewBox="0 0 1440 900" preserveAspectRatio="none" focusable="false"><path d="M0 240 C240 150 480 150 720 240 C960 330 1200 330 1440 240 L1440 370 C1200 460 960 460 720 370 C480 280 240 280 0 370 Z" fill="#b9f0cb" fillOpacity="0.46" /><path d="M0 640 C240 730 480 730 720 640 C960 550 1200 550 1440 640 L1440 770 C1200 680 960 680 720 770 C480 860 240 860 0 770 Z" fill="#cef7db" fillOpacity="0.54" /></svg><svg className="site-bg-wave-tile" viewBox="0 0 1440 900" preserveAspectRatio="none" focusable="false"><path d="M0 240 C240 150 480 150 720 240 C960 330 1200 330 1440 240 L1440 370 C1200 460 960 460 720 370 C480 280 240 280 0 370 Z" fill="#b9f0cb" fillOpacity="0.46" /><path d="M0 640 C240 730 480 730 720 640 C960 550 1200 550 1440 640 L1440 770 C1200 680 960 680 720 770 C480 860 240 860 0 770 Z" fill="#cef7db" fillOpacity="0.54" /></svg></div></div><div className="site-bg-parallax site-bg-parallax-3"><div className="site-bg-stream site-bg-stream-3" /></div><div className="site-bg-cursor-trail" /><div className="site-bg-cursor" /></div><a className="skip-link" href="#main-content">Skip to content</a><Header /><main id="main-content" tabIndex={-1}>{children}</main><Footer /><SiteMotion /><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "Organization", name: site.name, description: site.description, areaServed: { "@type": "Country", name: "Bangladesh" }, ...(publicOrigin ? { url: publicOrigin } : {}) }).replace(/</g, "\\u003c") }} /></body></html>;
}
