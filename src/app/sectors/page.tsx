import { PageHero, PhotoBlock, CallToAction, SectionNav, TextLink } from "@/components/editorial";
import { LoopVideo } from "@/components/loop-video";
import { clips } from "@/content/clips";
import { sectors } from "@/content/sectors";
import { whatWeDo } from "@/config/site";
import { pageMetadata } from "@/lib/metadata";
export const metadata = pageMetadata("Sectors", "Research interests across health, education, agriculture, inclusion, finance, climate, retail, and cities.", "/sectors");
export default function Sectors() {
  return <>
    <PageHero clip={clips.fishers} title="Connected lives, wider perspectives" text="Our research interests across communities and markets." />
    <SectionNav label="What we do" links={whatWeDo} current="/sectors" />
    <section className="container sector-details">{sectors.map(s => <article id={s.id} className="sector-detail" key={s.id} data-reveal>
      {s.clip ? <LoopVideo clip={s.clip} sizes="(max-width: 767px) 100vw, 50vw" /> : <PhotoBlock photo={s.image} />}
      <div><h2>{s.title}</h2><p className="lead">{s.description}</p><blockquote>{s.question}</blockquote></div>
    </article>)}</section>
    <section className="container next-step"><p>Working in a sector not listed here? Our methods travel well.</p><TextLink href="/contact">Tell us about your question</TextLink></section>
    <CallToAction />
  </>;
}
