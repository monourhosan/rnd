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
import { SampleField } from "@/components/live-graphics";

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
      <svg className="highlights-rivers" viewBox="0 0 2400 200" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <path d="M0 70 C 200 30, 400 110, 600 70 S 1000 30, 1200 70 S 1600 110, 1800 70 S 2200 30, 2400 70" />
        <path d="M0 110 C 220 70, 380 150, 600 110 S 980 70, 1200 110 S 1620 150, 1800 110 S 2180 70, 2400 110" />
        <path d="M0 150 C 180 120, 420 185, 600 150 S 1020 115, 1200 150 S 1580 185, 1800 150 S 2220 115, 2400 150" />
      </svg>
      <div className="container"><ul>{highlights.map(h => <li key={h.label}><strong data-count={/^\d+$/.test(h.value) ? h.value : undefined}>{h.value}</strong><span>{h.label}</span><small>{h.detail}</small></li>)}</ul></div>
    </section>
    <div className="home-content container">
      <section className="home-approach home-section" id="perspective">
        <div><p className="eyebrow">Who we are</p><h2>People. Context. Evidence.</h2><p>Mirror Metrics is a Bangladesh-based social and market research organization. We explore how people experience communities, markets, and services, and help organizations make decisions grounded in local context.</p>
          <TextLink href="/about">About us</TextLink></div>
        <SampleField />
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
