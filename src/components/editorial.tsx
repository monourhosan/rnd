import Image from "next/image";
import Link from "next/link";
import type { Photo } from "@/content/images";
import { clips, type Clip } from "@/content/clips";
import { insights, readingTime } from "@/content/insights";
import type { NavLink } from "@/config/site";
import { LoopVideo, VideoToggle } from "./loop-video";
import { Reflection } from "./reflection";

export function TextLink({ href, children }: { href: string; children: React.ReactNode }) { return <Link href={href} className="text-link">{children}</Link>; }

export function PhotoBlock({ photo, className = "", preload = false, sizes = "(max-width: 767px) 100vw, 50vw" }: { photo: Photo; className?: string; preload?: boolean; sizes?: string }) {
  return <div className={`photo ${className}`}><Image src={photo.src} alt={photo.alt} fill sizes={sizes} preload={preload} /></div>;
}

/** Page opening: footage or a photograph, mirrored below the waterline as data points. */
export function PageHero({ title, text, clip, photo, children, bn = false }: { title: React.ReactNode; text?: string; clip?: Clip; photo?: Photo; children?: React.ReactNode; bn?: boolean }) {
  return <section className="page-hero over-video" lang={bn ? "bn" : undefined}>
    <div className="hero-media" data-reflect-source>
      {clip ? <LoopVideo clip={clip} sizes="100vw" preload hd /> : photo && <Image src={photo.src} alt={photo.alt} fill sizes="100vw" preload />}
    </div>
    <Reflection />
    <div className="hero-shade" aria-hidden="true" />
    <div className="container page-hero-copy"><h1>{title}</h1>{text && <p>{text}</p>}{children}</div>
    {clip && <div className="container page-hero-credit"><VideoToggle bn={bn} /><span>{bn && clip.placeBn ? <>{clip.placeBn}। ভিডিও: </> : <>{clip.place}. Filmed by </>}{clip.by}, <Link href="/credits">{clip.license}</Link></span></div>}
  </section>;
}

/** Page opening without a picture, for reference pages and forms. */
export function PageIntro({ title, text }: { title: React.ReactNode; text?: string }) {
  return <section className="page-intro container"><h1>{title}</h1>{text && <p className="lead">{text}</p>}</section>;
}

/** Tabs linking the pages of one section, e.g. Services / Sectors / Our approach. */
export function SectionNav({ label, links, current }: { label: string; links: NavLink[]; current: string }) {
  return <nav className="section-nav" aria-label={label}><div className="container"><ul>{links.map(n => <li key={n.href}><Link href={n.href} aria-current={n.href === current ? "page" : undefined}>{n.label}</Link></li>)}</ul></div></nav>;
}

export function InsightCard({ article }: { article: (typeof insights)[number] }) {
  return <article className="insight-card" data-reveal><Link href={`/insights/${article.slug}`}><PhotoBlock photo={article.image} sizes="(max-width: 767px) 100vw, 400px" /><h3>{article.title}</h3></Link><p className="card-meta">{article.category} · {readingTime(article)}</p></article>;
}

/** Splits a sentence into words that light up as the reader scrolls. Plain text without JavaScript. */
export function ScrollWords({ children }: { children: string }) {
  const words = children.split(" ");
  return <p className="scroll-words" data-progress style={{ "--n": words.length } as React.CSSProperties}>{words.map((word, i) => <span key={i} style={{ "--i": i } as React.CSSProperties}>{word}{i < words.length - 1 ? " " : ""}</span>)}</p>;
}

export function CallToAction() {
  return <section className="closing on-dark">
    <LoopVideo clip={clips.crowd} sizes="100vw" />
    <div className="container"><h2 id="closing-heading">Better decisions start with evidence.</h2><p>Tell us what you need to find out. A clear question is a good start, and we can shape the rest together.</p>
      <Link href="/contact" className="button button-gold">Discuss your project</Link></div>
  </section>;
}

export const steps = [
  { title: "Understand", text: "Define the question and the decision it serves." },
  { title: "Design", text: "Choose methods and a sample that fit." },
  { title: "Engage", text: "Listen and collect with care." },
  { title: "Analyze", text: "Verify the data and examine patterns." },
  { title: "Translate", text: "Turn findings into clear insights." },
  { title: "Learn", text: "Agree practical next steps." },
];
