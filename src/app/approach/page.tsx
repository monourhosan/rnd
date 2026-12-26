import { PageHero, PhotoBlock, CallToAction, SectionNav, steps } from "@/components/editorial";
import { whatWeDo } from "@/config/site";
import { clips } from "@/content/clips";
import { photos } from "@/content/images";
import { pageMetadata } from "@/lib/metadata";
export const metadata = pageMetadata("Our approach", "Thoughtful study design, respectful collection, careful analysis, and clear insights.", "/approach");
const commitments = [
  ["Methods that fit", "Combine surveys, interviews, and observation around the question."],
  ["Consent & privacy", "Explain the purpose, collect only what is needed, and respect the right to decline."],
  ["Quality by design", "Pilot instruments, check consistency, and document decisions throughout."],
  ["Inclusion", "Consider language, time, mobility, and access. Be clear about whose experience is represented."],
  ["Useful findings", "Connect evidence to the decision, with uncertainty and practical next steps in view."],
];
export default function Approach() {
  return <>
    <PageHero clip={clips.paddy} title="Thoughtful methods, clearer decisions" text="Six steps take a study from the first conversation to something you can act on." />
    <SectionNav label="What we do" links={whatWeDo} current="/approach" />
    <section className="container process-section"><h2>From question to insight</h2>
      <ol className="process" data-progress>{steps.map((s, i) => <li key={s.title} style={{ "--i": i } as React.CSSProperties}><span className="step-number" aria-hidden="true">{i + 1}</span><h3>{s.title}</h3><p>{s.text}</p></li>)}</ol>
    </section>
    <section className="container commitments"><div className="commitments-photo"><PhotoBlock photo={photos.farming} /></div><div>
      <h2>Care at every step</h2>{commitments.map(([title, text]) => <article key={title} data-reveal><h3>{title}</h3><p>{text}</p></article>)}
    </div></section>
    <CallToAction />
  </>;
}
