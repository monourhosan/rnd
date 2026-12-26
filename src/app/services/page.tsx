import Link from "next/link";
import { PageHero, CallToAction, SectionNav } from "@/components/editorial";
import { MarketRoute } from "@/components/market-route";
import { whatWeDo } from "@/config/site";
import { clips } from "@/content/clips";
import { services } from "@/content/services";
import { pageMetadata } from "@/lib/metadata";
export const metadata = pageMetadata("Services", "Social research, market research, evaluation, fieldwork, and analysis for Bangladesh.", "/services");
export default function Services() {
  return <>
    <PageHero clip={clips.market} title="Research shaped around your question" text="Six kinds of work, combined in whatever way answers what you need to know." />
    <SectionNav label="What we do" links={whatWeDo} current="/services" />
    <div className="container split-layout">
      <aside className="page-index"><nav aria-label="Service sections">{services.map(s => <a key={s.id} href={"#" + s.id}>{s.title}</a>)}<a href="#market">Example market study</a></nav></aside>
      <div>{services.map(s => <section className="service-detail" id={s.id} key={s.id}>
        <h2>{s.title}</h2><p className="lead">{s.description}</p>
        <blockquote>{s.question}</blockquote>
        <div className="method-output">
          <div><h3>Possible methods</h3><ul>{s.methods.map(m => <li key={m}>{m}</li>)}</ul></div>
          <div><h3>What you could receive</h3><ul>{s.outputs.map(o => <li key={o}>{o}</li>)}</ul></div>
        </div>
        <div className="service-links"><Link className="text-link" href={"/contact?interest=" + s.id}>Ask about {s.title.charAt(0).toLowerCase() + s.title.slice(1)}</Link>
          {s.id === "market-consumer-research" && <a className="text-link" href="#market">Follow an example study on the map</a>}</div>
      </section>)}</div>
    </div>
    <MarketRoute />
    <CallToAction />
  </>;
}
