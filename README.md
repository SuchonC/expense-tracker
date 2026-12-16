# My Money — her instance

A cute mobile-first expense notebook that lives on one phone.
**This deployment is for one person only** — it starts completely
empty, and every entry she adds is stored only in that phone's
browser storage. Nothing about anyone else's spending is in here.

**Live site:** https://suchonc.github.io/expense-tracker/

Open it, enter the PIN (see below), add expenses from the Add tab,
and browse them in History and Chart. All v3 fun remains: big
category chips, silly meme reactions for sweet treats (about half
the time), sounds, swipe/Close to dismiss.

## A note on where the data lives (important)

- Entries persist in her phone's localStorage: they survive reloads
  and reopening the installed app.
- They are **not** backed up anywhere else by default. Phone-local
  storage can be evicted by the browser after long inactivity if the
  site is not installed to the home screen, and clearing browser
  data (or losing the phone) wipes it.
- **Export a backup once a month** from History → Export backup
  (downloads a JSON file). Import backup restores/merges it.
- GitHub Pages hosting (the app files themselves) is durable — that
  does **not** make phone-local expense data durable. The backup
  habit above, or the optional sync below, is what protects it.

## PIN gate

The app opens with a simple 4–6 digit PIN screen. Unlocking is
remembered **only for that browser tab session** (sessionStorage) —
close the tab/app and it asks again.

- **Default PIN: `1234`** — please change it before relying on it.
  In `index.html`, find `PIN_HASH` and replace the hash with the
  SHA-256 of your new PIN, e.g.:

  ```sh
  printf %s 'YOURNEW...PIN' | shasum -a 256
  ```

  then commit and push so Pages redeploys.
- **Forgot the PIN?** Recovery is simple because this is casual
  privacy, not a vault: change `PIN_HASH` as above and push, or
  clear the site data in the browser (which also clears entries —
  export a backup first if you still can).
- **Honest limits:** static-site code on a public host can be
  inspected by a determined person, and this gate can be bypassed
  by anyone who looks at the page source. The real protection right
  now is stronger and simpler: **no expense data exists in the
  deployed files at all** — entries live only on her phone. Later
  hardening, if wanted: Cloudflare Access in front of the site, or a
  real auth/data backend (Supabase/Firebase free tiers). Either
  needs a fresh account signup by the owner; nothing here fakes it.

## Optional future sync (her data endpoint)

The site works fully phone-local. If durable sync is wanted later,
deploy `apps-script/Code.gs` against a spreadsheet **she or the
owner controls**:

1. In that spreadsheet: Extensions → Apps Script (bound script), or
   go to <https://script.google.com> and paste `Code.gs` in,
   setting `SPREADSHEET_ID` at the top to your sheet's ID.
2. **Deploy → New deployment → Web app.**
3. **Execute as: Me**, **Who has access: Anyone** (only people with
   the secret `/exec` URL can append rows; keep the URL private —
   it will live in `config.js`).
4. Deploy, accept the authorisation prompt, copy the `/exec` URL.
5. Put the URL into `config.js` as `APPEND_ENDPOINT_URL`, commit
   and push. New entries then also append one row to Sheet1 A:H
   (with locking and a duplicate check over the last 50 rows).

## Add it to the home screen

- **iPhone (Safari):** Share → **Add to Home Screen**.
- **Android (Chrome):** menu → **Install app**.

Installed-to-home-screen apps keep their site data far more
reliably than a browser tab, and launch fullscreen like a real app.

## Privacy — the honest version

GitHub Pages is public to anyone who has the URL. Because this
instance deploys with an empty data set and her entries never leave
the phone, there is nothing expense-shaped to read in the deployed
files. The PIN gate is casual privacy (keeps a borrowed phone or a
curious glance out), not security. Don't treat the PIN as a secret
worth more than that, and see the PIN section for the upgrade paths.

## Separation from other tracking

This deployment is **her instance only**: its own repo/path, its own
storage namespace (`my-money-her-v1`), its own (empty) data. Any
separate tracking for someone else later should be a **separate
deployment** — different repo or path, different storage namespace,
its own data snapshot — never mixed into this one, and there is no
profile switcher in the UI by design.

## Meme reactions

Keyword lists (`SWEET_KEYWORDS`, `HEALTHY_KEYWORDS`, English + Thai)
and the remote GIFs (`SWEET_MEMES`, `HEALTHY_MEMES`) live at the top
of the script in `index.html` — edit those lists to taste. GIFs are
hotlinked from Giphy (not copied into this repo); if one fails to
load, an original SVG face takes over. A ~50% random gate decides
whether a triggered item pops a meme at all (`?forceMeme=1` forces
it for testing, `?seed=<n>` makes the gate deterministic,
`?freezeMeme=<index|healthy>` holds one open for screenshots).
