# mukuljagganath.com

Personal site: React 19 + Vite + Tailwind 4, a static build hosted on Cloudflare Pages.

- **Edit content:** `src/data/content.ts`. Every word on the site lives in this file.
- **Run locally:** `npm install`, then `npm run dev`.
- **Build:** `npm run build`. The output goes to `dist/`.
- **Environment variable:** `VITE_WEB3FORMS_KEY`. Get the key from web3forms.com and set it in Cloudflare Pages under Settings → Variables.
- **Resumes:** `public/resume/*.pdf`. To update one, replace the file and keep the same file name.

## Enquiries

The site's form sends enquiries to **Web3Forms**, which emails them to mukuljagganath@gmail.com. The visitor's address is set as Reply-To, so pressing Reply in Gmail answers them directly.

`gmail/auto-reply.gs` is a Google Apps Script that sends each visitor an automatic "thanks, I got your message" email from Gmail, and labels enquiries **Enquiries** and **Enquiries/Acknowledged**.

- **Set up:** paste the script at script.google.com, run `setup` once, and allow Gmail access.
- **Switch off:** run `stopAutoReply`.
- **Test:** run `node gmail/auto-reply.test.cjs` to check the helpers locally.
