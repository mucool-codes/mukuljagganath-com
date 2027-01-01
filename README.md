# mukuljagganath.com

Personal site: plain HTML, CSS and JavaScript in `public/`, with one 3D world drawn live behind every page. There is no framework. Cloudflare builds it with `npm run build`, which copies `public/` to `dist/`. **Whatever is on `main` goes live by itself.**

- **Edit the words:** `source/content.py`, plus `source/build.py` for the front page. Then run `python3 source/build.py`, which writes the pages in `public/`. Don't edit the `.html` files by hand, because the next build replaces them.
- **Run locally:** `npm install`, then `npm run dev`, and open http://localhost:8787.
- **Resumes:** `public/resume/*.pdf`. To update one, replace the file and keep the same file name. Four versions: `Backend`, `SDE` (full stack), `AIML` and `Data`. These are web copies of the base resumes, without the phone number.
- **Form key:** the Web3Forms key is in the pages and is public by design.
- **Fonts:** Special Gothic and Host Grotesk, both under the Open Font License (`public/f/LICENSE.txt`).

## The world

- `public/engine.js` draws the blocks, light and water with WebGL2. `public/flight.js` moves the camera as you scroll.
- `public/places.js` holds what moves at Ledgerpay (the balance), QuantEdge (the prices) and SignalForge (the watchtower). Their stonework is in `source/world/more.py`.
- The world itself is the data in `public/w/`. To change it, edit `source/world/` and run `source/world/all.sh` (needs Python and a C compiler).
- Without WebGL2, on a computer too slow for 3D, or with `?nogl` in the address, the site shows still pictures instead. `source/tests/stills_day.cjs` makes the daytime ones.

## Checks

With `npm run dev` running and Playwright available, for example `URL=http://localhost:8787/ node source/tests/pages.cjs`. `form.cjs` uses a pretend mail service, so it never sends an email.

## Enquiries

The site's form sends enquiries to **Web3Forms**, which emails them to mukuljagganath@gmail.com. The visitor's address is set as Reply-To, so pressing Reply in Gmail answers them directly.

`gmail/auto-reply.gs` is a Google Apps Script that sends each visitor an automatic "thanks, I got your message" email from Gmail, and labels enquiries **Enquiries** and **Enquiries/Acknowledged**.

- **Set up:** paste the script at script.google.com, run `setup` once, and allow Gmail access.
- **Switch off:** run `stopAutoReply`.
- **Test:** run `node gmail/auto-reply.test.cjs` to check the helpers locally.
