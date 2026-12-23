/*
 * Fails if a built page, stylesheet or script points at a file in the site that
 * is not there.
 *
 *   npm run build
 *   npm run check:links            (or: node tools/check-links.mjs <dist folder>)
 *
 * It reads href, src, poster, srcset and the other places a page names a file,
 * url() in CSS, and quoted "/path/file.ext" strings in scripts. An address that
 * vercel.json redirects or rewrites counts as there. Addresses on other sites
 * are not followed.
 */
import { readFileSync, readdirSync, existsSync, statSync } from "node:fs";
import { resolve, join, relative, dirname, posix } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const dist = resolve(process.argv[2] || join(root, "dist"));
if (!existsSync(join(dist, "index.html"))) {
  console.error(`No built site in ${dist}. Build first.`);
  process.exit(2);
}

const vercel = JSON.parse(readFileSync(join(root, "vercel.json"), "utf8"));
const routed = [...(vercel.redirects || []), ...(vercel.rewrites || [])]
  .filter((r) => !r.has && r.source !== "/")
  .map((r) => new RegExp("^" + r.source.replace(/:\w+\*/g, ".*").replace(/:\w+/g, "[^/]+") + "$"));

const files = readdirSync(dist, { recursive: true })
  .map(String)
  .filter((f) => statSync(join(dist, f)).isFile());

const isFile = (p) => existsSync(p) && statSync(p).isFile();
function served(path) {
  const at = join(dist, path);
  return isFile(at) || isFile(join(at, "index.html")) || isFile(at + ".html")
    || routed.some((r) => r.test(path));
}

const PATTERNS = {
  html: [
    /\s(?:href|src|poster|action|data-src|data-large)\s*=\s*"([^"]*)"/g,
    /url\(\s*['"]?([^'")]+)['"]?\s*\)/g,
  ],
  css: [/url\(\s*['"]?([^'")]+)['"]?\s*\)/g],
  js: [/["'`](\/[\w\-./]+\.(?:html|css|js|json|png|jpe?g|webp|svg|gif|mp4|webm|pdf|glb|woff2?|zip|exe|gz))["'`]/g],
};

const missing = new Set();
for (const file of files) {
  const kind = file.split(".").pop();
  if (!PATTERNS[kind]) continue;
  const text = readFileSync(join(dist, file), "utf8");
  const from = "/" + relative(dist, join(dist, file)).replace(/\\/g, "/");

  const targets = [];
  for (const pattern of PATTERNS[kind]) {
    for (const m of text.matchAll(pattern)) targets.push(m[1]);
  }
  if (kind === "html") {
    for (const m of text.matchAll(/\ssrcset\s*=\s*"([^"]*)"/g)) {
      for (const part of m[1].split(",")) targets.push(part.trim().split(/\s+/)[0]);
    }
  }

  for (let target of targets) {
    target = target.replace(/^https:\/\/(www\.)?m3xi\.com(?=\/|$)/, "");
    // Other sites, mail links, data:, in-page anchors (also written %23, inside
    // an inline SVG), template strings, and "..." written in a comment.
    if (!target || /^([a-z][a-z0-9+.-]*:|\/\/|#|%23|\?)/i.test(target)
      || target.includes("${") || target.includes("...")) continue;
    let path = target.split(/[#?]/)[0];
    if (!path) continue;
    if (!path.startsWith("/")) path = posix.join(posix.dirname(from), path);
    try { path = decodeURIComponent(path); } catch { /* leave it as written */ }
    if (!served(path)) missing.add(`${from} -> ${path}`);
  }
}

if (missing.size) {
  console.error(`${missing.size} link(s) to something that is not there:`);
  for (const line of [...missing].sort()) console.error("  " + line);
  process.exit(1);
}
console.log(`Links fine: ${files.filter((f) => /\.(html|css|js)$/.test(f)).length} built files checked.`);
