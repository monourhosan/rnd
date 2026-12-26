"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { bengaliLink, contactLink, primaryNav, whatWeDo } from "@/config/site";

const isActive = (pathname: string, href: string) => pathname === href || pathname.startsWith(href + "/");

export function Header() {
  const pathname = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const dropdown = useRef<HTMLDivElement>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [openFor, setOpenFor] = useState(pathname);
  const [scrolled, setScrolled] = useState(false);
  // Close the dropdown whenever the route changes.
  if (openFor !== pathname) { setOpenFor(pathname); setMenuOpen(false); }
  const groupActive = whatWeDo.some(n => isActive(pathname, n.href));

  function closeMenu() {
    dialog.current?.close();
    document.body.style.overflow = "";
    trigger.current?.setAttribute("aria-expanded", "false");
    trigger.current?.focus();
  }
  useEffect(() => {
    dialog.current?.close();
    document.body.style.overflow = "";
    trigger.current?.setAttribute("aria-expanded", "false");
    return () => { document.body.style.overflow = ""; };
  }, [pathname]);
  // The bar is clear over footage at the top of a page and turns solid once content scrolls under it.
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 40);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [pathname]);
  useEffect(() => {
    if (!menuOpen) return;
    function onPointer(event: PointerEvent) { if (!dropdown.current?.contains(event.target as Node)) setMenuOpen(false); }
    function onKey(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setMenuOpen(false);
      dropdown.current?.querySelector<HTMLButtonElement>("button")?.focus();
    }
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("pointerdown", onPointer); document.removeEventListener("keydown", onKey); };
  }, [menuOpen]);

  return <header className="site-header" data-solid={scrolled || undefined}>
    <div className="header-inner container">
      <Link href="/" className="brand" aria-label="Mirror Metrics home">
        <Image src="/brand/eye-mark-clear.webp" width={62} height={36} alt="" loading="eager" />
        <span><strong>Mirror Metrics</strong><small>Research & Consultancy</small></span>
      </Link>
      <nav aria-label="Main navigation" className="desktop-nav">
        <div className="nav-dropdown" ref={dropdown} onMouseLeave={() => setMenuOpen(false)} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget as Node)) setMenuOpen(false); }}>
          <button type="button" className={`nav-dropdown-toggle${groupActive ? " is-active" : ""}`} aria-expanded={menuOpen} aria-controls="what-we-do-menu" onClick={event => setMenuOpen(open => event.detail === 0 ? !open : true)} onMouseEnter={() => setMenuOpen(true)}>What we do<span className="nav-caret" aria-hidden="true" /></button>
          <div id="what-we-do-menu" className="nav-dropdown-panel" hidden={!menuOpen}>
            {whatWeDo.map(n => <Link key={n.href} href={n.href} aria-current={isActive(pathname, n.href) ? "page" : undefined} onClick={() => setMenuOpen(false)}><strong>{n.label}</strong><span>{n.description}</span></Link>)}
          </div>
        </div>
        {primaryNav.map(n => <Link key={n.href} href={n.href} aria-current={isActive(pathname, n.href) ? "page" : undefined}>{n.label}</Link>)}
        <Link href={bengaliLink.href} lang="bn" className="lang-link" aria-label="বাংলায় পড়ুন: কাজের ধারা" aria-current={isActive(pathname, bengaliLink.href) ? "page" : undefined}>{bengaliLink.label}</Link>
        <Link href={contactLink.href} className="button header-cta" aria-current={isActive(pathname, contactLink.href) ? "page" : undefined}>{contactLink.label}</Link>
      </nav>
      <button ref={trigger} className="menu-button" aria-haspopup="dialog" aria-controls="mobile-menu" aria-expanded="false" onClick={() => { dialog.current?.showModal(); document.body.style.overflow = "hidden"; trigger.current?.setAttribute("aria-expanded", "true"); }}>Menu<span aria-hidden="true" /></button>
    </div>
    <dialog id="mobile-menu" ref={dialog} className="mobile-dialog on-dark" aria-label="Navigation menu" onClose={closeMenu} onCancel={event => { event.preventDefault(); closeMenu(); }} onKeyDown={event => {
      if (event.key !== "Tab") return;
      const controls = Array.from(event.currentTarget.querySelectorAll<HTMLElement>("a[href], button:not([disabled])"));
      const first = controls[0];
      const last = controls[controls.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
    }}>
      <div className="menu-top"><Image src="/brand/eye-mark-clear.webp" width={62} height={36} alt="" /><button onClick={closeMenu} aria-label="Close navigation menu">Close</button></div>
      <nav aria-label="Mobile navigation">
        {[{ label: "Home", href: "/" }, ...whatWeDo, ...primaryNav].map(n => <Link key={n.href} href={n.href} onClick={closeMenu} aria-current={(n.href === "/" ? pathname === "/" : isActive(pathname, n.href)) ? "page" : undefined}>{n.label}</Link>)}
      </nav>
      <div className="menu-actions">
        <Link href={contactLink.href} className="button button-gold" onClick={closeMenu}>Discuss your project</Link>
        <Link href={bengaliLink.href} lang="bn" className="menu-lang" onClick={closeMenu}>বাংলায় পড়ুন: {bengaliLink.description}</Link>
      </div>
    </dialog>
  </header>;
}
