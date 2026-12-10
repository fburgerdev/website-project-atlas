# website-project-atlas
Public-facing website for Project Atlas.

Run `npm start` with Node 22.13 or later and open http://127.0.0.1:3000. Run the integration test with `npm test`.

For hosting, set `HOST` and `PORT` to the listener required by the host. Mount a persistent directory at `DATA_DIR` for the SQLite subscriber database. Serve the site over HTTPS. The form records addresses for Project Atlas updates. Sending updates is a separate operation.

## GitHub Pages

Pages serves the checked-in `index.html` on `main` from `/ (root)`. Styles, scripts and icons live in `public/`. The public call to action links to Florian’s GitHub profile. Run `node build-pages.mjs` to regenerate the root page after changing the template or setting an HTTPS `ATLAS_SIGNUP_URL`. The Node version retains the SQLite signup form.
