import { PageHero, PhotoBlock, CallToAction } from "@/components/editorial";
import { clips } from "@/content/clips";
import { applications } from "@/content/applications";
import { pageMetadata } from "@/lib/metadata";
export const metadata = pageMetadata("Our work", "Illustrative research scenarios showing how Mirror Metrics approaches real questions. These are not completed client projects.", "/work");
export default function Work() {
  return <>
    <PageHero clip={clips.river} title="Questions worth exploring" text="Six example scenarios that show how we would approach a real question. They are not completed client projects." />
    <section className="container application-list">{applications.map(a => <article id={a.id} className="application-detail" key={a.id} data-reveal>
      <div className="application-title"><PhotoBlock photo={a.image} sizes="(max-width: 767px) 100vw, 420px" /><h2>{a.title}</h2><p>{a.category}</p></div>
      <dl><div className="application-question"><dt>Question</dt><dd>{a.question}</dd></div><div><dt>How we would study it</dt><dd>{a.approach}</dd></div><div><dt>What you could decide</dt><dd>{a.decision}</dd></div></dl>
    </article>)}</section>
    <CallToAction />
  </>;
}
