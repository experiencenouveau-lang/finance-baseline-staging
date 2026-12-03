# Finance Baseline staging

The staging copy of the Finance Baseline landing page and app, for testers before anything goes live. Not the live site, and not listed by search engines.

- Landing page: `index.html`
- App (offline build, data stays in the tester's browser): `app/index.html`
- Tracking: `track.js` sends visits, waitlist sign-ups and feedback to a Google Sheet. The sheet's web app address goes in `config.js`.

## Tester links

Add `?t=` and a name so each row in the sheet says who it came from, for example:

`https://experiencenouveau-lang.github.io/finance-baseline-staging/?t=amina`

The name is remembered on that tester's browser, so it also follows them into the app.

## Tracking setup (once)

1. Open the Google Sheet "Finance Baseline staging tracker".
2. Extensions > Apps Script. Replace the code with `tracker.gs` from this repository and save.
3. Pick `setup` in the function menu and click Run. Allow the permissions it asks for.
4. Deploy > New deployment > type Web app. Execute as: Me. Who has access: Anyone. Deploy.
5. Copy the web app address (it ends in `/exec`) into `config.js` and commit.

The web app address can be found by anyone who opens the page's code, so treat the sheet as test data only.
