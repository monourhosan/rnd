import Link from "next/link";
import { CallToAction, ImageHero, InsightCard, PhotoBlock, TextLink, steps } from "@/components/editorial";
import { photos } from "@/content/images";
import { services } from "@/content/services";
import { sectors } from "@/content/sectors";
import { insights } from "@/content/insights";
import { applications } from "@/content/applications";
import { pageMetadata } from "@/lib/metadata";
import { LatestNews } from "@/components/latest-news";
import { FieldMotionShowcase } from "@/components/field-motion";

export const metadata = pageMetadata("Research that reflects reality", "Thoughtful social and market research in Bangladesh. Understand people, communities, and markets through clear, actionable evidence.", "/");

const highlights = [
  { value: String(services.length), label: "Research services", detail: "From social research to evaluation" },
  { value: String(sectors.length), label: "Focus sectors", detail: "Health, livelihoods, markets and more" },
  { value: "Mixed", label: "Methods", detail: "Qualitative, quantitative and participatory" },
  { value: "Local", label: "Context", detail: "Research designed in and for Bangladesh" },
];

export default function Home() {
  return <>
    <ImageHero home photo={photos.hero} eyebrow="Social & market research · Bangladesh" title="Research that reflects reality." description="We help organizations understand people, communities, and markets, and turn evidence into clearer decisions." />
    <section className="home-highlights" aria-label="Mirror Metrics at a glance">
      <div className="container"><ul>{highlights.map(h => <li key={h.label}><strong>{h.value}</strong><span>{h.label}</span><small>{h.detail}</small></li>)}</ul></div>
    </section>
    <div className="home-content container">
      <section className="home-approach home-section" id="perspective">
        <div><p className="eyebrow">Who we are</p><h2>People. Context. Evidence.</h2><p>Mirror Metrics is a Bangladesh-based social and market research organization. We explore how people experience communities, markets, and services, and help organizations make decisions grounded in local context.</p></div>
        <TextLink href="/about">About us</TextLink>
      </section>
      <section className="home-section home-capabilities">
        <div className="home-section-head"><div><p className="eyebrow">What we do</p><h2>Research services</h2></div><TextLink href="/services">All services</TextLink></div>
        <div className="reference-services">{services.map((s, i) => <article key={s.id}><Link href={`/services#${s.id}`}><span className="service-number">0{i + 1}</span><h3>{s.title}</h3><p>{s.short}</p><span className="service-more">Learn more<span className="arrow" aria-hidden="true">↗</span></span></Link></article>)}</div>
      </section>
      <section className="home-section home-process">
        <div className="home-section-head"><div><p className="eyebrow">How we work</p><h2>A clear path from question to decision</h2></div><TextLink href="/approach">Our approach</TextLink></div>
        <ol className="home-steps">{steps.map((s, i) => <li key={s.title}><span>0{i + 1}</span><h3>{s.title}</h3><p>{s.text}</p></li>)}</ol>
      </section>
      <FieldMotionShowcase />
      <section className="home-section home-applications">
        <div className="home-section-head"><div><p className="eyebrow">Research in practice</p><h2>How research can help</h2></div><TextLink href="/work">View all scenarios</TextLink></div>
        <p className="illustrative-disclosure">Illustrative scenarios, not completed client projects.</p>
        <div className="reference-project-grid">{applications.slice(0, 3).map(a => <article key={a.id}><Link href={`/work#${a.id}`} aria-label={`Explore ${a.title}`}><PhotoBlock photo={a.image} sizes="(max-width: 767px) 100vw, 320px" /></Link><p className="project-category">{a.category}</p><h3><Link href={`/work#${a.id}`}>{a.title}</Link></h3></article>)}</div>
      </section>
      <section className="home-section home-sectors">
        <div className="home-section-head"><div><p className="eyebrow">Sectors</p><h2>Where we focus</h2></div><TextLink href="/sectors">Explore sectors</TextLink></div>
        <ul className="sector-chips">{sectors.map(s => <li key={s.id}><Link href={`/sectors#${s.id}`}>{s.title}</Link></li>)}</ul>
      </section>
      <section className="home-section home-insights">
        <div className="home-section-head"><div><p className="eyebrow">Insights</p><h2>Perspectives</h2></div><TextLink href="/insights">All perspectives</TextLink></div>
        <div className="insight-grid">{insights.slice(0, 3).map(a => <InsightCard article={a} key={a.slug} />)}</div>
      </section>
      <LatestNews />
    </div>
    <CallToAction />
  </>;
}
