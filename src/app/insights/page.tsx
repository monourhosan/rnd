import Link from "next/link";
import { PageIntro, PhotoBlock, InsightCard, CallToAction } from "@/components/editorial";
import { insights, readingTime } from "@/content/insights";
import { pageMetadata } from "@/lib/metadata";
export const metadata = pageMetadata("Perspectives", "Original perspectives on research, inclusion, and making evidence useful.", "/insights");
export default function Insights() {
  const featured = insights[0];
  return <>
    <PageIntro title="Perspectives" text="Ideas on research, people, and making evidence useful." />
    <section className="container featured-insight"><Link href={"/insights/" + featured.slug} aria-hidden="true" tabIndex={-1}><PhotoBlock photo={featured.image} preload sizes="(max-width: 899px) 100vw, 760px" /></Link><div>
      <h2><Link href={"/insights/" + featured.slug}>{featured.title}</Link></h2><p className="lead">{featured.abstract}</p>
      <p className="card-meta">{featured.category} · {readingTime(featured)}</p>
    </div></section>
    <section className="container insight-grid">{insights.slice(1).map(a => <InsightCard key={a.slug} article={a} />)}</section>
    <CallToAction />
  </>;
}
