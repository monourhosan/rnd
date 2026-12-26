/** The origin of a public HTTPS address, or undefined for empty, invalid, plain HTTP and local addresses. */
function httpsOrigin(address?: string) {
  try {
    const url = new URL(address ?? "");
    return url.protocol === "https:" && !/^(localhost|127\.)/.test(url.hostname) ? url.origin : undefined;
  } catch { return undefined; }
}

/**
 * The public address used for search engines and share pictures.
 * A configured address wins. Otherwise the live Vercel deployment uses the production domain that Vercel reports,
 * without "https://". Preview and local copies have no public address, so they ask search engines to stay away.
 */
export function resolveOrigin({ configured, vercelEnv, vercelDomain }: { configured?: string; vercelEnv?: string; vercelDomain?: string }) {
  return httpsOrigin(configured) ?? (vercelEnv === "production" && vercelDomain ? httpsOrigin(`https://${vercelDomain}`) : undefined);
}
