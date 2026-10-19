# mukuljagganath.com

Personal site: React 19 + Vite + Tailwind 4, a static build hosted on Cloudflare Pages.

- **Edit content:** `src/data/content.ts`. Every word on the site lives in this file.
- **Run locally:** `npm install`, then `npm run dev`.
- **Build:** `npm run build`. The output goes to `dist/`.
- **Form key:** the Web3Forms key is in `src/data/content.ts` (`web3formsKey`). It is public by design. You can override it with the `VITE_WEB3FORMS_KEY` environment variable.
- **Resumes:** `public/resume/*.pdf`. To update one, replace the file and keep the same file name.

## Project pages

Each project in `src/data/content.ts` can lead with one visual:

- **Screens:** `media`. Images live in `public/work/<project>/` as `name.webp` (full size) and `name-thumb.webp` (960×600 preview). The ReferrAI screens are Stitch interface designs with demo data, labelled as such through `mediaNote`.
- **Live demo:** `demo: "router" | "analyzer"`. The code is in `src/components/site/demos/` and loads only when the demo is on screen.
- **Charts:** `charts: "trustgraph" | "triage"`. The code is in `src/components/site/charts/`. Every value comes from the project write-ups.

`arch` drives the animated "How a request flows" diagram: each step's `note` is shown on hover or focus. `decisions` fills the case study's "Decisions & trade-offs" section. You can link straight to a case study with `?project=<id>`, for example `https://mukuljagganath.com/?project=tiered`.

## Enquiries

The site's form sends enquiries to **Web3Forms**, which emails them to mukuljagganath@gmail.com. The visitor's address is set as Reply-To, so pressing Reply in Gmail answers them directly.

`gmail/auto-reply.gs` is a Google Apps Script that sends each visitor an automatic "thanks, I got your message" email from Gmail, and labels enquiries **Enquiries** and **Enquiries/Acknowledged**.

- **Set up:** paste the script at script.google.com, run `setup` once, and allow Gmail access.
- **Switch off:** run `stopAutoReply`.
- **Test:** run `node gmail/auto-reply.test.cjs` to check the helpers locally.
