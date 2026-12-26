import Link from "next/link";
import { CallToAction, PhotoBlock, ScrollWords, TextLink } from "@/components/editorial";
import { FieldRoute } from "@/components/field-route";
import { HomeHero } from "@/components/home-hero";
import { LatestNews } from "@/components/latest-news";
import { LoopVideo, VideoToggle } from "@/components/loop-video";
import { MarketRoute } from "@/components/market-route";
import { SamplingMap } from "@/components/sampling-map";
import { StudyJourney } from "@/components/study-journey";
import { services } from "@/content/services";
import { sectors } from "@/content/sectors";
import { insights, readingTime } from "@/content/insights";
import { applications } from "@/content/applications";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata("Research that reflects reality", "Thoughtful social and market research in Bangladesh. Understand people, communities, and markets through clear, actionable evidence.", "/");

export default function Home() {
  const [featured, ...others] = insights;
  return <>
    <HomeHero />

    <section className="statement container" id="perspective" aria-label="About Mirror Metrics">
      <ScrollWords>A number only means something when you know the person behind it. So we start with people: where they live, what they earn, who they trust, and why they choose what they choose.</ScrollWords>
      <div className="statement-links"><TextLink href="/about">About Mirror Metrics</TextLink><Link href="/kajer-dhara" lang="bn" className="text-link">বাংলায় পড়ুন</Link></div>
    </section>

    <StudyJourney />
    <SamplingMap />
    <FieldRoute />

    <section className="service-index container" aria-labelledby="services-heading">
      <div className="section-head"><h2 id="services-heading">What do you need to understand?</h2><TextLink href="/services">All services</TextLink></div>
      <ul className="service-rows">{services.map(s => <li key={s.id} data-reveal><Link href={`/services#${s.id}`}><span className="service-question">{s.question}</span><span className="service-name"><strong>{s.title}</strong>{s.short}</span></Link></li>)}</ul>
    </section>

    <MarketRoute />

    <section className="sector-wall" aria-labelledby="sectors-heading">
      <div className="container">
        <div className="section-head"><h2 id="sectors-heading">Where we look</h2><div className="section-actions"><VideoToggle /><TextLink href="/sectors">All sectors</TextLink></div></div>
        <ul className="sector-tiles">{sectors.map(s => <li key={s.id} className={`tile-${s.id}`} data-reveal><Link href={`/sectors#${s.id}`}>
          {s.clip ? <LoopVideo clip={s.clip} sizes="(max-width: 767px) 100vw, 50vw" /> : <PhotoBlock photo={s.image} sizes="(max-width: 767px) 100vw, 40vw" />}
          <span className="tile-copy"><strong>{s.title}</strong><span>{s.question}</span></span>
        </Link></li>)}</ul>
        <p className="fine-print">Footage and photographs show everyday life in Bangladesh. They are not recordings of our fieldwork. <Link href="/credits">See who filmed them</Link></p>
      </div>
    </section>

    <section className="scenarios container" aria-labelledby="scenarios-heading">
      <div className="section-head"><div><h2 id="scenarios-heading">How a study could help you</h2><p className="lead">Example scenarios, not completed client projects.</p></div><TextLink href="/work">All scenarios</TextLink></div>
      <div className="scenario-list">{applications.slice(0, 3).map(a => <article key={a.id} data-reveal>
        <h3><Link href={`/work#${a.id}`}>{a.title}</Link></h3>
        <dl><div><dt>Question</dt><dd>{a.question}</dd></div><div><dt>How we would study it</dt><dd>{a.approach}</dd></div><div><dt>What you could decide</dt><dd>{a.decision}</dd></div></dl>
      </article>)}</div>
    </section>

    <section className="perspectives on-dark" aria-labelledby="perspectives-heading">
      <div className="container">
        <div className="section-head"><h2 id="perspectives-heading">Perspectives on doing research well</h2><TextLink href="/insights">All perspectives</TextLink></div>
        <div className="perspectives-grid">
          <article className="perspective-lead" data-reveal><Link href={`/insights/${featured.slug}`}><PhotoBlock photo={featured.image} sizes="(max-width: 899px) 100vw, 640px" /><h3>{featured.title}</h3></Link><p>{featured.abstract}</p></article>
          <div className="perspective-list">{others.map(a => <article key={a.slug} data-reveal><h3><Link href={`/insights/${a.slug}`}>{a.title}</Link></h3><p>{a.abstract}</p><p className="card-meta">{a.category} · {readingTime(a)}</p></article>)}</div>
        </div>
      </div>
    </section>

    <div className="container"><LatestNews /></div>
    <CallToAction />
  </>;
}
