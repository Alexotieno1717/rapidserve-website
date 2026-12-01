# RapidServe website source

Snapshot of the published website with the scrolling header, restored logo and BC, Canada footer. Source commit: `f703c8ca129a41138c099f8987ebd71df090ebd6`.

## Run locally

Unzip the archive and open a terminal in the `RapidServe` folder. To preview the public pages, use Python 3:

```sh
python3 -m http.server 8080 --bind 127.0.0.1 --directory dist
```

Open http://127.0.0.1:8080/ in a browser. On Windows, use `py -3` in place of `python3` if needed. The public pages and price estimator work in this preview; form submissions, uploads, email and the private inbox require a configured Worker environment.

To rebuild the Worker and run the automated checks, use Node.js 24:

```sh
node scripts/build.mjs
node scripts/validate.mjs
node scripts/test-uploads.mjs
```

The upload tests use simulated storage and do not send real email.

## Source layout

- `dist/*.html`, `dist/site-pages.css`, and `dist/site.js`: public pages, styles and browser behaviour.
- `dist/rapidserve-logo.png`: brand asset.
- `worker/index.template.js`: request and contact endpoints, uploads and authenticated inbox. Edit this template for server changes.
- `dist/server/index.js`: generated Cloudflare Worker with embedded site assets.
- `.openai/hosting.json`: existing Sites deployment metadata.

Live submissions require a Worker with a `BUCKET` binding. Email delivery also requires host-configured sender settings and credentials; inbox access requires trusted authentication by the host. Use separate development settings and storage when testing outside production. No runtime secrets, stored requests or client uploads are included.
