/*
 * Ambient, looping graphics that make the homepage feel alive. They are pure SVG + CSS
 * (see live.css), deterministic on the server, and illustrative only: they show the
 * idea of research, never real figures. With reduced motion they render as still images.
 */

const bars = [
  { x: 22, h: 46 }, { x: 72, h: 68 }, { x: 122, h: 56 }, { x: 172, h: 86 }, { x: 222, h: 102 },
];
const base = 120;
const points = bars.map(b => ({ x: b.x + 13, y: base - b.h - 10 }));

/** Floating card in the home hero: bars rise, a trend line draws, stages light up in turn. */
export function HeroInsightCard() {
  return <div className="hero-insight" aria-hidden="true">
    <p className="hero-insight-eyebrow"><span className="live-dot" />Research in motion</p>
    <p className="hero-insight-title">From voices to evidence</p>
    <svg viewBox="0 0 270 130" className="hero-insight-chart" focusable="false">
      {[30, 60, 90].map(y => <line key={y} x1="0" x2="270" y1={y} y2={y} className="hi-grid" />)}
      <line x1="0" x2="270" y1={base} y2={base} className="hi-axis" />
      {bars.map((b, i) => <rect key={b.x} x={b.x} y={base - b.h} width="26" height={b.h} rx="3" className="hi-bar" style={{ "--i": i } as React.CSSProperties} />)}
      <path d={"M" + points.map(p => `${p.x} ${p.y}`).join(" L")} pathLength={1} className="hi-line" />
      {points.map((p, i) => <circle key={p.x} cx={p.x} cy={p.y} r="4" className="hi-point" style={{ "--i": i } as React.CSSProperties} />)}
    </svg>
    <ol className="hero-insight-steps"><li>Listen</li><li>Analyse</li><li>Decide</li></ol>
    <p className="hero-insight-note">Illustrative visual</p>
  </div>;
}

/** Small integer hash (xorshift-multiply) giving a well-scattered, repeatable value. */
function hash(n: number) {
  let x = (n + 1) * 0x9e3779b1;
  x = Math.imul(x ^ (x >>> 16), 0x85ebca6b);
  x = Math.imul(x ^ (x >>> 13), 0xc2b2ae35);
  return (x ^ (x >>> 16)) >>> 0;
}

const cols = 15;
const rows = 9;
/** A field of dots, like respondents in a sample; individual dots quietly light up. */
export function SampleField() {
  const dots = Array.from({ length: cols * rows }, (_, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    // Deterministic pseudo-random pattern so server and client render the same markup.
    const live = hash(i) % 100 < 32;
    const delay = (hash(i + 1013) % 1000) / 1000 * 7;
    return { cx: 10 + col * 20, cy: 10 + row * 20, live, delay, key: i };
  });
  return <figure className="sample-field">
    <svg viewBox="0 0 300 180" focusable="false" aria-hidden="true">
      {dots.map(d => <circle key={d.key} cx={d.cx} cy={d.cy} r="3.2" className={d.live ? "sf-dot is-live" : "sf-dot"} style={d.live ? { animationDelay: `${d.delay.toFixed(2)}s` } : undefined} />)}
    </svg>
    <figcaption><strong>Every data point is a person.</strong> We listen carefully, then look for the pattern.</figcaption>
  </figure>;
}
