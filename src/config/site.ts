import { resolveOrigin } from "@/lib/origin";

export const site = {
  name: "Mirror Metrics Research and Consultancy Ltd",
  shortName: "Mirror Metrics",
  description: "Bangladesh-based social and market research. Thoughtful research, local context, and clear evidence for decisions about people, communities, and markets.",
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL || "",
  phone: "",
  address: "",
  socialLinks: [] as { label: string; url: string }[],
};
export type NavLink = { label: string; href: string; description?: string };
/** "What we do" pages: shown as a dropdown in the header and as tabs on each page. */
export const whatWeDo: NavLink[] = [
  { label: "Services", href: "/services", description: "Social, market and evaluation research" },
  { label: "Sectors", href: "/sectors", description: "Where our research focuses" },
  { label: "Our approach", href: "/approach", description: "How we design and deliver research" },
];
/** Top-level links that follow the "What we do" menu. */
export const primaryNav: NavLink[] = [
  { label: "Our work", href: "/work" },
  { label: "Insights", href: "/insights" },
  { label: "About", href: "/about" },
];
export const contactLink: NavLink = { label: "Contact us", href: "/contact" };
export const bengaliLink: NavLink = { label: "বাংলা", href: "/kajer-dhara", description: "কাজের ধারা" };
/** Server only: the Vercel values do not exist in the browser. */
export const publicOrigin = resolveOrigin({
  configured: process.env.NEXT_PUBLIC_SITE_URL,
  vercelEnv: process.env.VERCEL_ENV,
  vercelDomain: process.env.VERCEL_PROJECT_PRODUCTION_URL,
});
