# On hold

Pages taken out of m3xi.com on 13 September 2026, when M3XI narrowed to two
products: **CallMe** (the front page) and **M3XI Spatial** (what M3XI Studio
became: property walkthroughs for agencies).

Nothing in this folder is built or deployed. Vite only builds the pages listed
in `vite.config.js` plus `public/`, and this folder is neither. Old URLs are
redirected in `vercel.json` so shared links still land somewhere.

They were moved with `git mv`, so their history is intact. To bring one back,
move it to its old path and add it to `vite.config.js` again.

| File here | Was served at | Why it is here |
|---|---|---|
| `cornelia.html` | `/cornelia.html` | Cornelia (NoteTaker) is on hold. It was never released on a store; the page was a waitlist. Its Supabase project is paused. |
| `autouv.html` | `/autouv.html` | AutoUV is on hold. Its Supabase project (licences and Stripe checkout) is paused. |
| `products/index.html` | `/products/` | Listed Cornelia and AutoUV. Already unreachable behind a redirect. |
| `callme-waitlist-page.html` | `/callme.html` | Superseded, not paused. It still described CallMe as a dating app with a waitlist; CallMe is live on Google Play and the front page is now about CallMe. |
| `studio/generate.html`, `images.html`, `video.html` | `/studio/generate.html` and the two redirects | Image, video and words generation removed from the Studio. |
| `studio/editor.html` | `/studio/editor.html` | Video editor removed. |
| `studio/pricing.html` | `/studio/pricing.html` | Creator credit packs removed; the business tier is the only pricing. |
| `studio/library.html` | `/studio/library.html` | Published walkthroughs are shown on the Spatial Engine page itself. |
| `public-studio/free.html` | `/studio/free.html` | Free in-browser generation removed. |
| `public-studio/ugc.html` | `/studio/ugc.html` | UGC studio removed. |

## Taken off on 23 December 2026

The company site says only what M3XI does today, so unreleased products and
plans came off it. Their old URLs go to the front page.

| File here | Was served at | Why it is here |
|---|---|---|
| `breeze/index.html` | `/breeze/` | Breeze is unreleased; the page was a waitlist. Its Supabase project is paused, so the form could not save anyone. The addresses already on the list are still in that project. |
| `glasses/index.html` | `/glasses/` | A concept for smart glasses, not a product. |
| `research/index.html` | `/research/` | Mostly concepts and plans. |

Their styles, scripts and pictures moved here too, the same day, because
anything in `public/` can still be opened by its address:

| File here | Goes back to |
|---|---|
| `breeze/breeze.css`, `breeze/breeze.js` | `src/` |
| `breeze/img/` | `public/img/breeze/` |
| `glasses/glasses.css` | `src/` |
| `glasses/connections/` | `public/connections/` |
| `waitlist.js` | `public/` (the old Cornelia, AutoUV, CallMe waitlist and UGC pages load it) |
| `network.js` | `shared/` (the drifting-points drawing; no page was loading it) |
| `autouv/AutoUV.exe`, `AutoUV-portable.zip`, `AutoUV-Linux-x86_64.tar.gz` | `public/autouv/` |

To bring a page back, move it and its files to their old paths, add it to
`vite.config.js` and take its redirects out of `vercel.json`. The Breeze dark
theme (`.mx-breeze` rules) was taken out of `shared/inside.css`, `src/brand.css`
and `src/journey.css`; it is in the git history. The front page used to forward
`/#waitlist` and `/#study-…` to these pages; bring that back only after the
redirects are gone, or the two go round in a circle.

The old `callme-waitlist-page.html` showed screenshots from `public/callme/`.
Those were deleted on 23 December 2026, not moved: they show an app that looks
different today. Use new ones if that page ever comes back.

## Still deliberately live

- `public/autouv/version.json`. Copies of AutoUV that are already installed
  check that file for updates; removing it would make them error. It points at
  `public/autouv/index.html`, a short notice that AutoUV is paused. The
  installers are no longer served (see above).
- The backend actions for image, video and UGC in `m3ix-generate` are still
  deployed. Nothing on the site calls them any more, and with no render box
  connected they refuse without charging.
