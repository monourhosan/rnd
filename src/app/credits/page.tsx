import { PageIntro } from "@/components/editorial";
import { footageCredits, photoCredits, type Credit } from "@/content/credits";
import { pageMetadata } from "@/lib/metadata";
export const metadata = pageMetadata("Photo and video credits", "The photographers and filmmakers behind the images of Bangladesh on this website.", "/credits");
function CreditList({ items }: { items: Credit[] }) {
  return <ul className="credit-list">{items.map(c => <li key={c.source}><p><a href={c.source} rel="noreferrer">{c.title}</a></p><p>{c.by}, <a href={c.licenseUrl} rel="license noreferrer">{c.license}</a></p><p>{c.use}</p></li>)}</ul>;
}
export default function Credits() {
  return <>
    <PageIntro title="Photo and video credits" text="Every photograph and film on this website was made in Bangladesh by the people named here. Thank you to them." />
    <div className="container prose-page">
      <section><h2>Footage</h2><p>The clips were shortened, cropped, looped, and lightly colour corrected, and the sound was removed. Clips under a ShareAlike licence remain available under that same licence.</p><CreditList items={footageCredits} /></section>
      <section><h2>Photographs</h2><CreditList items={photoCredits} /></section>
      <section><h2>Map and figures</h2><p>Division outlines come from <a href="https://www.geoboundaries.org/" rel="noreferrer">geoBoundaries</a> and are in the public domain (CC0). District outlines on the market research map come from the Bangladesh Bureau of Statistics and OCHA, through <a href="https://www.geoboundaries.org/" rel="noreferrer">geoBoundaries</a>, under <a href="https://creativecommons.org/licenses/by/3.0/igo/" rel="noreferrer">CC BY 3.0 IGO</a>. We simplified them. Rivers on both trip maps, and the land around Bangladesh on the market research map, come from <a href="https://www.naturalearthdata.com/" rel="noreferrer">Natural Earth</a>, also public domain. Population figures come from the Bangladesh Bureau of Statistics, Population and Housing Census 2022, preliminary report.</p></section>
      <section><h2>About the people pictured</h2><p>These images show everyday life. Nobody in them is presented as an employee, client, study participant, or endorser of Mirror Metrics.</p></section>
    </div>
  </>;
}
