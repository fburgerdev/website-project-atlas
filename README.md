# website-project-atlas
Public-facing website for Project Atlas.

Run `npm start` with Node 22.13 or later and open http://127.0.0.1:3000. Run the integration test with `npm test`.

For hosting, set `HOST` and `PORT` to the listener required by the host. Mount a persistent directory at `DATA_DIR` for the SQLite subscriber database. Serve the site over HTTPS. The form records addresses for Project Atlas updates. Sending updates is a separate operation.

## GitHub Pages

Select GitHub Actions as the Pages source. The workflow publishes `dist/` after changes reach `main`. To preview that version locally, run `node build-pages.mjs` and serve `dist/` with a static server. Set the repository variable `ATLAS_SIGNUP_URL` to an HTTPS mailing-list signup page when available. The static site otherwise links to Florian’s GitHub profile. The Node version retains the SQLite signup form.
