import Link from "next/link";
import { notFound } from "next/navigation";
import { insights, readingTime } from "@/content/insights";
import { PhotoBlock, InsightCard } from "@/components/editorial";
import { pageMetadata } from "@/lib/metadata";
type Props = { params: Promise<{ slug: string }> };
export function generateStaticParams() { return insights.map(a => ({ slug: a.slug })); }
export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const article = insights.find(a => a.slug === slug);
  return article ? pageMetadata(article.title, article.abstract, `/insights/${slug}`) : {};
}
export default async function Article({ params }: Props) {
  const { slug } = await params;
  const article = insights.find(a => a.slug === slug);
  if (!article) notFound();
  return <>
    <article className="article-page">
      <header className="article-header container">
        <nav aria-label="Breadcrumb" className="breadcrumbs"><Link href="/insights">Perspectives</Link></nav>
        <h1>{article.title}</h1><p className="lead">{article.abstract}</p>
        <p className="card-meta">Mirror Metrics Editorial · {article.category} · {readingTime(article)}</p>
      </header>
      <div className="container"><PhotoBlock className="article-photo" photo={article.image} preload sizes="100vw" /></div>
      <div className="split-layout container">
        <aside className="page-index"><nav aria-label="Article contents">{article.sections.map((s, i) => <a href={`#section-${i + 1}`} key={s.heading}>{s.heading}</a>)}</nav></aside>
        <div className="article-body">
          <p className="fine-print">Editorial perspective, not a company study report.</p>
          {article.sections.map((s, i) => <section id={`section-${i + 1}`} key={s.heading}><h2>{s.heading}</h2><p>{s.text}</p></section>)}
          <Link href="/contact" className="button">Discuss your question</Link>
        </div>
      </div>
    </article>
    <section className="related"><div className="container"><h2>More perspectives</h2><div className="insight-grid">{insights.filter(a => a.slug !== slug).map(a => <InsightCard article={a} key={a.slug} />)}</div></div></section>
  </>;
}
