import { PageIntro, PhotoBlock, CallToAction, SectionNav, TextLink } from "@/components/editorial";
import { photos } from "@/content/images";
import { sectors } from "@/content/sectors";
import { whatWeDo } from "@/config/site";
import { pageMetadata } from "@/lib/metadata";
export const metadata = pageMetadata("Sectors", "Research interests across health, education, agriculture, inclusion, finance, climate, retail, and cities.", "/sectors");
export default function Sectors() {
  return <>
    <PageIntro image={photos.rural} eyebrow="Sectors" title="Connected lives. Wider perspectives." text="Our research interests across communities and markets." />
    <SectionNav label="What we do" links={whatWeDo} current="/sectors" />
    <section className="container sector-detail-grid">{sectors.map((s, i) => <article id={s.id} className="sector-detail" key={s.id}>
      <PhotoBlock photo={s.image} priority={i < 2} /><h2>{s.title}</h2><p>{s.description}</p>
      <div className="sector-question"><p className="eyebrow">A question we might explore</p><p>{s.question}</p></div>
    </article>)}</section>
    <section className="container sector-next"><p>Working in a sector not listed here? Our methods travel well.</p><TextLink href="/contact">Tell us about your question</TextLink></section>
    <CallToAction />
  </>;
}
