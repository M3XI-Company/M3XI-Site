/*
 * m3xi.com — the one header and footer, stamped into every root page.
 *
 *   node tools/site-chrome.mjs        rewrite the <header class="m3-head"> and
 *                                     <footer class="m3-foot"> of every page below
 *
 * The pages are plain HTML (Vite bundles them as they are), so the chrome is
 * copied into each one. Change the nav HERE and run the script, rather than
 * editing sixteen files by hand. tools/build-team.mjs imports header() and
 * footer() for the pages it generates.
 *
 * Products, research, services, company, support and a contextual call to action.
 */
import { readFileSync, writeFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

// path: the page's own URL. cta: which button the header carries.
export const PAGES = {
  "team/index.html": {path: "/team/", section: "/team/"},
  "michael/index.html": {path: "/michael/", section: "/team/"},
  "team/erica/index.html": {path: "/team/erica/", section: "/team/"},
  "team/fifi-ling/index.html": {path: "/team/fifi-ling/", section: "/team/"},
  "team/leo-chi/index.html": {path: "/team/leo-chi/", section: "/team/"},
  "team/noor/index.html": {path: "/team/noor/", section: "/team/"},
  "team/oshea-oneill/index.html": {path: "/team/oshea-oneill/", section: "/team/"},
  "michael/portfolio/index.html": {path: "/michael/portfolio/", section: "/team/"},
  "michael/portfolio/engineering.html": {path: "/michael/portfolio/", section: "/team/"},
  "michael/portfolio/cv.html": {path: "/michael/portfolio/", section: "/team/"},
  "index.html": { path: "/", cta: "breeze" },
  "about/index.html": { path: "/about/" },
  "research/index.html": { path: "/research/" },
  "services/index.html": { path: "/services/" },
  "glasses/index.html": { path: "/glasses/" },
  "breeze/index.html": { path: "/breeze/", cta: "breeze" },
  "callme/index.html": { path: "/callme/", cta: "callme" },
  "design/index.html": { path: "/design/", cta: "callme" },
  "events/index.html": { path: "/events/", cta: "callme" },
  "e/index.html": { path: "/e/", cta: "callme" },
  "j/index.html": { path: "/j/", cta: "callme" },
  "questions/index.html": { path: "/questions/", cta: "callme" },
  "safety/index.html": { path: "/safety/", cta: "callme" },
  "delete-account/index.html": { path: "/delete-account/", cta: "breeze" },
  "child-safety/index.html": { path: "/child-safety/", cta: "breeze" },
  "privacy/index.html": { path: "/privacy/", cta: "breeze" },
  "terms/index.html": { path: "/terms/", cta: "breeze" },
  "contact/index.html": { path: "/contact/", cta: "breeze" },
  "jobs/index.html": { path: "/jobs/", cta: "breeze" },
};


const cur = (href, path) => (href === path ? ' aria-current="page"' : "");
const wordmark = '<a class="m3-brand" href="/" aria-label="M3XI home"><img src="/M.png" width="34" height="34" alt="">M3XI</a>';
export function header({path, cta, section}){
  const link = (url, name, img) => '<a href="' + url + '"' + cur(url,section || path) + '>' + (img ? '<img src="'+img+'" alt="" width="25" height="25">' : '') + name + '</a>';
  const menu = (name, contents) => '<details class="m3-drop"><summary>' + name + '</summary><div class="m3-menu">' + contents + '</div></details>';
  const action = cta === "callme" ? '<a class="m3-get" data-store="auto" href="https://play.google.com/store/apps/details?id=com.m3xi.callme">Get CallMe</a>'
    : path === "/breeze/" ? '<a class="m3-get m3-get--breeze" href="#waitlist">Join the waitlist</a>'
    : path === "/contact/" ? '<a class="m3-get m3-get--breeze" href="/#products">Our products</a>'
    : '<a class="m3-get m3-get--breeze" href="/contact/">Get in touch</a>';
  return `<header class="m3-head">
  <div class="m3-bar">
    ${wordmark}
    <nav class="m3-nav" aria-label="Main" id="mx-nav">
      ${menu('Products',link('/#products','All products')+link('/callme/','CallMe','/callme-icon.png')+link('/breeze/','Breeze','/img/breeze/breeze-icon-192.png')+link('/design/','CallMe Create')+link('/events/','CallMe Events'))}
      ${link('/research/','Research')}
      ${link('/services/','Services')}
      ${menu('Company',link('/about/','About M3XI')+link('/team/','Team')+link('/jobs/','Careers'))}
      ${menu('Support',link('/questions/','Questions')+link('/safety/','Safety')+link('/contact/','Contact'))}
    </nav>
    ${action}
    <button class="mx-toggle" type="button" aria-label="Toggle navigation" aria-expanded="false" aria-controls="mx-nav"><i></i><i></i></button>
  </div>
  <span class="mx-progress" aria-hidden="true"></span>
</header>`;
}

export function footer({ path, cta = "breeze" }) {
  const a = (href, label) => `<li><a href="${href}"${cur(href, path)}>${label}</a></li>`;
  return `<footer class="m3-foot" data-stores="off"><div class="m3-footin">
  <div>${wordmark}<p class="m3-tag">We are connected.</p></div>
  <nav class="m3-footnav" aria-label="Footer">
    <div><p class="m3-fh">Products</p><ul>
      ${a("/callme/", "CallMe")}
      ${a("/breeze/", "Breeze")}
      ${a("/design/", "CallMe Create")}
      ${a("/events/", "CallMe Events")}
    </ul></div>
    <div><p class="m3-fh">Support</p><ul>
      ${a("/questions/", "Questions")}
      ${a("/safety/", "Safety")}
      ${a("/contact/", "Contact")}
      ${a("/delete-account/", "Delete account")}
    </ul></div>
    <div><p class="m3-fh">Company</p><ul>
      ${a("/about/", "About M3XI")}
      ${a("/research/", "Research")}
      ${a("/glasses/", "Smart glasses")}
      ${a("/services/", "Services")}
      ${a("/team/", "Team")}
      ${a("/jobs/", "Careers")}
    </ul></div>
    <div><p class="m3-fh">Legal</p><ul>
      ${a("/privacy/", "Policies")}
      ${a("/terms/", "Terms")}
      ${a("/child-safety/", "Child safety")}
    </ul></div>
  </nav>
</div>
<div class="mx-colophon">
  <span>&copy; <span id="year">2026</span> M3XI LTD</span>
  <button class="mx-top" type="button">Back to top</button>
  <span>London, UK <time></time></span>
</div></footer>`;
}

const HEAD_RE = /<header class="m3-head">[\s\S]*?<\/header>/;
const FOOT_RE = /<footer class="m3-foot"[^>]*>[\s\S]*?<\/footer>/;

export function stamp(html, opts) {
  if (!HEAD_RE.test(html) || !FOOT_RE.test(html)) throw new Error("no shared header/footer found");
  return html.replace(HEAD_RE, () => header(opts)).replace(FOOT_RE, () => footer(opts));
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  for (const [file, opts] of Object.entries(PAGES)) {
    const p = resolve(root, file);
    let html;
    try { html = readFileSync(p, "utf8"); } catch { console.warn("skip (missing): " + file); continue; }
    const old = html.match(FOOT_RE);
    if (old && /data-store=/.test(old[0])) console.warn("note: " + file + " had its own store badges in the footer");
    const next = stamp(html, opts);
    if (next !== html) { writeFileSync(p, next); console.log("stamped " + file); }
  }
}
