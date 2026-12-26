# Abdul Razzaq | Freelance portfolio

A static portfolio with five original, fictional concept websites and hands-on service demonstrations. No client history or production transactions are implied.

## Run locally (Windows)
1. Extract the project folder.
2. Open that folder in your terminal.
3. Run `py -m http.server 8000 --directory public`.
4. Visit http://localhost:8000. To stop, press Ctrl+C.

If Python is not installed, open `public/index.html` directly; a local HTTP server is recommended for complete functionality and navigation.

## Project structure
- `public/index.html` — portfolio home and problem-solving labs.
- `public/restaurant/` — fictional dining and menu concept.
- `public/shop/` — fictional online store.
- `public/dashboard/` — fictional interactive analytics dashboard.
- `public/fitness/` — fictional fitness studio.
- `public/property/` — fictional property and architecture concept.

All demo forms, orders and inquiries are simulations; they do not send information, make reservations, or process payments. Dashboard data and product/property details are fictional. No server, authentication, database or live payments are included.

## Deploy
Use the project root in your GitHub repository. Both `vercel.json` and `netlify.toml` serve only the `public` folder and configure defensive response headers. The websites need no package installation or build command. On a Vercel project, select the **Other** framework and **public** output directory. Vercel Hobby is intended for personal, non-commercial use; use an appropriate plan if promoting paid services. Netlify's free plan permits commercial projects within its usage limits.

Security policies restrict scripts to local assets and hashes of authored inline scripts. If editing inline JavaScript, regenerate or update its SHA-256 CSP hash in both deployment configuration files and page-level CSP meta tags, then repeat browser testing. No hosting credential, API key, real form endpoint or other secret belongs in this repository.

## Working with clients
The portfolio demonstrates sample solutions, not an independent security audit or guarantee. For a real client project, agree on scope, data and integrations; test with the actual hosting provider and target devices before launch.
