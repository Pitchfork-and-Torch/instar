# INSTAR

A school for the cryptography [Cicada 3301](https://en.wikipedia.org/wiki/Cicada_3301) actually used.

Original seven-molt puzzle. Not affiliated. Not a recruiter. No identity collection. Not a Liber Primus solve.

Live: https://instar.jonbailey.xyz/

## What you practice

- View-source and hidden static files
- Atbash, then Vigenere (the 2012 emperor-key move, new plaintext)
- Book cipher against a local journal
- LSB steganography and a strings tail
- Audio spectrograms
- Classroom RSA (factor, invert, decrypt)
- Futhorc sound values (not Liber Primus gematria)
- A signed-statement / onion primer in the field manual
- Page 56 as a payload reading (ruled-out paths, no preimage search)

## Play

Open the live site. Begin at Hello. The first molt is not on the page you see.

Workbench (always open): `/workbench/`

v1.3.0 keeps the same hashed gates. It is a polish pass: sharper layout from phone to wide desktop, clearer focus and reduced-motion handling, a proper icon set, a stricter content security policy with no inline scripts or styles, and a sturdier offline shell. The spectrogram scales the whole recording into the frame. Hello can Continue the molt if you already shed a skin. Skip-to-content and main landmarks on every molt page. The workbench is a living lab (live dual pane, frequency, bit-planes, STFT sliders, RSA steps). Depth marks molt without scores. Optional Guide names the next neighborhood, never the lock. Optional Skins shows shed depth as dots only, off by default, names stay unspoken. The school installs as a quiet PWA.

## Local

The site is the `public/` folder. There is no separate build step. On Windows, `py -3` runs the same checks as `python3`.

```
npx --yes serve public
```

Rebuild puzzle payloads (spoilers live in the encoder):

```
py -3 scripts/build_payloads.py
```

Page 56 lab (public hex, no preimage search):

```
python3 scripts/page56_lab.py
```

Field lesson: `/husk/`

Page cook guard (no spoilers, no decipherment):

```
python3 scripts/cook_guard.py
```

The guard fails if a cook is about to commit the secret manifest, a new onion host, a credential shape, or a Liber Primus solve claim. The published dead page-56 v2 host stays allowlisted as a teaching artifact. Do not add a live hidden service. Do not claim a Cicada break.

Shed check (public-safe school gate, no secret journal). Run before a chamber or lab PR. CI runs the same command:

```
python3 scripts/shed_check.py
```

The shed check runs the cook guard, the page 56 lab, the unit lab, Ensure-TweetCard, the PWA precache check, the Pages headers check, the search-listing check, the page-lab contract, the 404/redirects door check, the cook map, the PWA manifest check, the EN-only check, the canonical-host check, the llms.txt check, the seal/icon check, the cache-freshness check, and the hits-slug check, then confirms the browser and CLI labs still agree, required public files are present, no new magnet / IPFS / Freenet / I2P locator landed, public copy stayed ASCII, the hello tweet card and hits slug `instar` still hold, and README / AGENTS.md do not claim a break. It does not open the secret journal. It is not a decipherment.

Page-cook map (when to run which gate):

```
python3 scripts/cook_map.py
```

See `scripts/COOK.md`. The map check fails if that file drops a live gate name, a no-onion rule, or the school-not-a-solve banner.

Ensure-TweetCard (after a visual or copy change; does not bump `?v=`):

```
python3 scripts/ensure_tweet_card.py
```

The card check fails if `public/og.jpg` is missing, `og:image` / `twitter:image` / JSON-LD disagree on `?v=`, `llms.txt` Version drifted, the hello hits slug is not `instar`, a public door lost its share card, or `puzzle.js` / `sw.js` / README drifted from that version. Cooks still bump `?v=` on purpose when the picture or hello copy changes.

Hits slug (after a public-door or hits-snippet edit):

```
python3 scripts/hits_check.py
```

The hits check fails if hello, workbench, or the field manual lost `data-site="instar"`, or if any public HTML page has the hits script without that slug. It does not fetch and does not name a molt answer.

PWA precache (after a new chamber; bump `CACHE` in `public/sw.js`):

```
python3 scripts/precache_check.py
```

The precache check fails if `KILL` is true, a listed path is missing on disk, or a public chamber is missing from `PRECACHE`. It does not fetch and does not name a molt answer.

Pages headers (after editing `public/_headers`):

```
python3 scripts/headers_check.py
```

The headers check fails if `/*` drops nosniff, a safe referrer policy, or CSP `default-src`, if any path opens CORS with `*`, or if `/sw.js` is not must-revalidate.

Cache freshness (after editing `public/_headers`):

```
python3 scripts/fresh_check.py
```

The freshness check fails if `/llms.txt`, `/sitemap.xml`, or `/sw.js` is not must-revalidate, or if `/manifest.webmanifest` is sticky or missing `Content-Type: application/manifest+json`. It does not deploy and does not name a molt answer.

Search listing (after a new chamber or a robots/sitemap edit):

```
python3 scripts/listing_check.py
```

The listing check fails if a public door (hello, workbench, manual) is noindex, a molt chamber is missing noindex, `sitemap.xml` lists a chamber or drops a door, or `robots.txt` hides the school.

Page-lab contract (when adding `scripts/page*_lab.py`):

```
python3 scripts/page_lab_contract.py
```

The contract fails if a page lab imports or calls a network client, never prints a `PAGE<n> OK` token, drops the no-preimage banner, or claims a Liber Primus break. Labs stay local. Do not fetch a hidden service.

404 / redirects (after editing `public/_redirects` or `public/404.html`):

```
python3 scripts/door_check.py
```

The door check fails if the 404 rule is gone, a redirect target is off-host or an onion, or `404.html` is missing noindex. Not every door is a door.

PWA manifest (after editing `public/manifest.webmanifest` or install chrome on a public door):

```
python3 scripts/manifest_check.py
```

The manifest check fails if `start_url` is not hello, `lang` is not `en`, an icon is missing on disk, a public door lost the manifest link, or `PRECACHE` dropped `/manifest.webmanifest`. It does not fetch and does not name a molt answer.

EN only (after a new HTML page; i18n is paused):

```
python3 scripts/en_check.py
```

The EN check fails if a public HTML page is missing `lang="en"`, `hreflang` or `og:locale:alternate` appears, hello lost `og:locale` `en_US`, or a locale / i18n directory landed under `public/`. It does not translate and does not name a molt answer.

Canonical host (after a new public door or a canonical edit):

```
python3 scripts/canon_check.py
```

The canonical check fails if hello, workbench, or the field manual lost its on-host canonical, a canonical or alternate href is off-host or an onion, or `404.html` claims a canonical. It does not fetch and does not name a molt answer.

llms.txt (after editing `public/llms.txt`):

```
python3 scripts/llms_check.py
```

The llms check fails if Version / Live / Workbench / Manual drift, a listed URL is off-host or an onion, or the not-a-hidden-service / unsolved / not-a-solve banner is gone. It does not fetch and does not name a molt answer.

Seal / icon (after a favicon or install-chrome edit):

```
python3 scripts/icon_check.py
```

The icon check fails if `public/media/seal.jpg` is missing, a page lost `/favicon.ico` or `/apple-touch-icon.png`, or a webmanifest icon under `/icons/` is missing or not its declared size. It does not fetch and does not name a molt answer.

## Deploy

```
powershell -ExecutionPolicy Bypass -File deploy.ps1
```

`deploy.ps1` runs `scripts/shed_check.py` first (python3 or `py -3`). A failed shed check does not deploy. The gate does not open the secret journal.

Cloudflare Pages project `instar-jonbailey`. Custom host `instar.jonbailey.xyz`.

## License

MIT. See `LICENSE`.
