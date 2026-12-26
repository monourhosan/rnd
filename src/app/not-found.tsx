import Link from "next/link";
import Image from "next/image";
export default function NotFound() { return <section className="not-found container"><Image src="/brand/eye-mark-clear.webp" alt="" width={155} height={90} /><h1>Page not found</h1><p className="lead">We looked, but this page is not here. It may have moved.</p><Link href="/" className="button">Back to the homepage</Link></section>; }
