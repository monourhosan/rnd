import Link from "next/link";
import { site, navigation } from "@/config/site";
export function Footer() {
  return <footer className="footer"><div className="container"><div className="footer-top">
    <div className="footer-identity">
      <Link href="/" className="footer-brand">Mirror Metrics<span>.</span></Link>
      <p>Social and market research in Bangladesh. We help organizations understand people, communities, and markets through clear, dependable evidence.</p>
      <Link href="/contact" className="button footer-cta">Discuss your project<span className="arrow" aria-hidden="true">↗</span></Link>
    </div>
    <nav aria-label="Footer navigation"><p className="footer-heading">Explore</p>{navigation.map(n => <Link key={n.href} href={n.href}>{n.label}</Link>)}</nav>
    <nav aria-label="Additional links"><p className="footer-heading">More</p><Link href="/approach">Our approach</Link><Link href="/sectors">Sectors</Link><Link href="/kajer-dhara" lang="bn">কাজের ধারা (বাংলা)</Link><Link href="/privacy">Privacy</Link></nav>
    <div className="footer-contact"><p className="footer-heading">Get in touch</p><p>Based in Bangladesh.</p>
      {site.email && <a href={"mailto:" + site.email}>{site.email}</a>}{site.phone && <a href={"tel:" + site.phone}>{site.phone}</a>}
      {!site.email && <Link href="/contact">Send an enquiry</Link>}
      {site.socialLinks.map(s => <a key={s.url} href={s.url} rel="noreferrer">{s.label}</a>)}
    </div>
  </div><div className="footer-bottom"><p>© {new Date().getFullYear()} {site.name}</p><a href="#top">Back to top ↑</a></div></div></footer>;
}
