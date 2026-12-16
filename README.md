# My Money — her instance

A cute mobile-first expense notebook that lives on one phone.
**This deployment is for one person only** — it starts completely
empty, and every entry she adds is stored only in that phone's
browser storage. Nothing about anyone else's spending is in here.

**Live site:** https://suchonc.github.io/expense-tracker/

Open it to the Add screen, add expenses, and browse them in History
and Chart. Categories include Food, Dessert / Sweet, Taxi, Travel,
Shopping, Healthy Food, Drinks, Fun, and Bills. All v3 fun remains:
big category chips, silly meme
reactions for sweet treats (about half the time), and
swipe/Close to dismiss.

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
  habit above is what protects it.

## Access and hardening

There is **no lock on the site**. The GitHub Pages URL is public, but
there is no expense data in the deployed files; entries live only in
her phone's localStorage. Later hardening options are future work only
if the owner asks.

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
the phone, there is no expense data to read in the deployed files.
There is no lock on the site.

## Separation from other tracking

This deployment is **her instance only**: its own repo/path, its own
storage namespace (`my-money-her-v1`), its own (empty) data. Any
separate tracking for someone else later should be a **separate
deployment** — different repo or path, different storage namespace,
its own data snapshot — never mixed into this one, and there is no
profile switcher in the UI by design.

## Meme reactions

Keyword lists (`SWEET_KEYWORDS`, `HEALTHY_KEYWORDS`, `SHOPPING_KEYWORDS`, English + Thai)
and reaction GIF arrays (`SWEET_MEMES`, `HEALTHY_MEMES`, `SHOPPING_MEMES`) live near the top
of the script in `index.html`. To add a GIF, copy its Giphy ID into the matching array as
`'https://media.giphy.com/media/ID/giphy.gif'`; the site hotlinks it rather than downloading
or storing the file. Product-specific reaction mappings for KFC, McDonald's, and Mixue are
in `PRODUCT_MEME_TRIGGERS`; edit those mappings to change the matching words, GIF URL, or
caption. If any GIF fails to load, its original SVG face remains visible. The ~50% random
gate is shared by dessert, healthy-food, shopping, and product reactions (`?forceMeme=1`
forces a reaction for testing, `?seed=<n>` makes the gate deterministic, and
`?freezeMeme=<index|healthy>` holds one open for screenshots).
