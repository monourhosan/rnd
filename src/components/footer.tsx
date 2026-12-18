import Link from "next/link";
import { site, whatWeDo, primaryNav, bengaliLink } from "@/config/site";
export function Footer() {
  return <footer className="footer"><div className="container"><div className="footer-top">
    <div className="footer-identity">
      <Link href="/" className="footer-brand">Mirror Metrics<span>.</span></Link>
      <p>Social and market research in Bangladesh. We help organizations understand people, communities, and markets through clear, dependable evidence.</p>
      <Link href="/contact" className="button footer-cta">Discuss your project<span className="arrow" aria-hidden="true">↗</span></Link>
    </div>
    <nav aria-label="What we do"><p className="footer-heading">What we do</p>{whatWeDo.map(n => <Link key={n.href} href={n.href}>{n.label}</Link>)}</nav>
    <nav aria-label="Organization"><p className="footer-heading">Organization</p>{primaryNav.map(n => <Link key={n.href} href={n.href}>{n.label}</Link>)}<Link href={bengaliLink.href} lang="bn">{bengaliLink.description} (বাংলা)</Link><Link href="/privacy">Privacy</Link></nav>
    <div className="footer-contact"><p className="footer-heading">Get in touch</p><p>Based in Bangladesh.</p>
      {site.email && <a href={"mailto:" + site.email}>{site.email}</a>}{site.phone && <a href={"tel:" + site.phone}>{site.phone}</a>}
      {!site.email && <Link href="/contact">Send an enquiry</Link>}
      {site.socialLinks.map(s => <a key={s.url} href={s.url} rel="noreferrer">{s.label}</a>)}
    </div>
  </div><div className="footer-bottom"><p>© {new Date().getFullYear()} {site.name}</p><a href="#top">Back to top ↑</a></div></div></footer>;
}
