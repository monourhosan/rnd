import Image from "next/image";
import Link from "next/link";
import { site, whatWeDo, primaryNav, bengaliLink } from "@/config/site";

export function Footer() {
  return <footer className="footer on-dark"><div className="container">
    <div className="footer-top">
      <div className="footer-identity">
        <Image src="/brand/eye-mark-clear.webp" width={124} height={72} alt="" />
        <p>Social and market research in Bangladesh, for organizations that want decisions grounded in how people really live.</p>
      </div>
      <nav aria-label="What we do"><h2>What we do</h2>{whatWeDo.map(n => <Link key={n.href} href={n.href}>{n.label}</Link>)}</nav>
      <nav aria-label="Organization"><h2>Organization</h2>{primaryNav.map(n => <Link key={n.href} href={n.href}>{n.label}</Link>)}<Link href={bengaliLink.href} lang="bn">{bengaliLink.description} (বাংলা)</Link></nav>
      <div className="footer-contact"><h2>Get in touch</h2>
        <Link href="/contact">Send an enquiry</Link>
        {site.email && <a href={"mailto:" + site.email}>{site.email}</a>}{site.phone && <a href={"tel:" + site.phone}>{site.phone}</a>}
        {site.socialLinks.map(s => <a key={s.url} href={s.url} rel="noreferrer">{s.label}</a>)}
      </div>
    </div>
    <div className="footer-bottom"><p>© {new Date().getFullYear()} {site.name}</p><nav aria-label="Legal"><Link href="/credits">Photo & video credits</Link><Link href="/privacy">Privacy</Link><a href="#top">Back to top</a></nav></div>
  </div></footer>;
}
