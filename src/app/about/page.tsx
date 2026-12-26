import { PageHero, PhotoBlock, CallToAction, ScrollWords, TextLink } from "@/components/editorial";
import { clips } from "@/content/clips";
import { photos } from "@/content/images";
import { pageMetadata } from "@/lib/metadata";
export const metadata = pageMetadata("About us", "Bangladesh-based social and market research, guided by integrity, curiosity, and care.", "/about");
const values = [
  ["Integrity", "Be clear about evidence and its limits."],
  ["Curiosity", "Question assumptions. Explore other explanations."],
  ["Respect", "Value people’s choices, time, and privacy."],
  ["Rigor", "Match the method to the question."],
  ["Clarity", "Make findings understandable and useful."],
  ["Collaboration", "Build understanding together."],
];
export default function About() {
  return <>
    <PageHero clip={clips.bridge} title="Understanding starts with people" />
    <section className="container statement">
      <ScrollWords>Mirror Metrics Research and Consultancy Ltd is a social and market research organization based in Bangladesh. We explore how people experience communities, markets, and services, helping organizations make decisions grounded in local context.</ScrollWords>
    </section>
    <section className="values"><div className="container">
      <h2>What we hold ourselves to</h2>
      <dl>{values.map(([title, text]) => <div key={title} data-reveal><dt>{title}</dt><dd>{text}</dd></div>)}</dl>
    </div></section>
    <section className="container rooted"><PhotoBlock photo={photos.boats} /><div>
      <h2>Rooted in Bangladesh</h2>
      <p className="lead">Language, place, and everyday circumstances shape what an answer means. Our research design starts with those differences.</p>
      <TextLink href="/approach">Our approach</TextLink>
    </div></section>
    <CallToAction />
  </>;
}
