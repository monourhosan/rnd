import { PageIntro, PhotoBlock } from "@/components/editorial";
import { ContactForm } from "@/components/contact-form";
import { contactReady, interestIds } from "@/lib/contact";
import { site } from "@/config/site";
import { photos } from "@/content/images";
import { pageMetadata } from "@/lib/metadata";
export const dynamic = "force-dynamic";
export const metadata = pageMetadata("Contact", "Discuss a research question or collaboration with Mirror Metrics in Bangladesh.", "/contact");
export default async function Contact({ searchParams }: { searchParams: Promise<{ interest?: string }> }) {
  const { interest } = await searchParams;
  const selected = interestIds.includes(interest as typeof interestIds[number]) ? interest! : "";
  return <>
    <PageIntro eyebrow="Contact" title="Let’s talk." text="Tell us what you’d like to understand. Share as much or as little as you know: a clear question is a good start, and we can shape the rest together." />
    <section className="container contact-layout"><aside><PhotoBlock photo={photos.rural} priority />
      <div className="contact-steps"><p className="eyebrow">What happens next</p><ol>
        <li><strong>We read your enquiry</strong><span>A member of our team reviews your question and context.</span></li>
        <li><strong>We arrange a conversation</strong><span>We talk through the decision you need to make and what evidence would help.</span></li>
        <li><strong>We propose an approach</strong><span>You receive a suggested design, methods, and next steps.</span></li>
      </ol></div>
      <p>Based in Bangladesh.</p>{site.email && <a className="text-link" href={"mailto:" + site.email}>{site.email} ↗</a>}
    </aside><ContactForm ready={contactReady()} defaultInterest={selected} /></section>
  </>;
}
