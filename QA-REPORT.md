# Portfolio QA report — 26 December 2026

## Completed
- All six static websites loaded in a Chromium desktop browser (1348px document content width); desktop layout visually reviewed. Mobile-width browser frames of 390px (375px content width after scrollbar) verified no page-level horizontal overflow for all six after correcting a fitness ticker overflow.
- Restaurant: all menu categories returned expected counts (12/all, 3 starters, 4 mains, 2 desserts, 3 drinks); demo reservation preview showed correct date/time/party and no booking.
- Shop: Lighting filter (2), search 'arc' (1), add lamp ($89), increment ($178), remove ($0), simulated checkout confirmed no order/payment.
- Analytics: reporting range changed from 30 to 7 days; key metrics changed; chart metric changed and corrected heading matched Orders; empty search state displayed; CSV downloaded and contained expected transaction columns and synthetic rows. Additional mocked DOM tests checked sorting, filtering, pagination and export.
- Fitness: Wednesday Ignite full, Saturday Ignite empty, Monday Forge booking preview completed with consent and sample alias; no actual booking. Ticker overflow fixed.
- Property: budget filter returned one Atrium House; details opened, preselected inquiry, and locally previewed requested time.
- Portfolio: layout fix toggle changed to fitting card, form rejected blank fields and accepted valid sample input, CSV cleanup removed one duplicate and blank row, downloaded four expected lines. Motion pause and explicit demo links verified.
- Static HTML local references, unique IDs, labels, image references and JavaScript syntax checked; no external runtime dependencies or inline handlers. No observed site-attributable errors in final browser checks (browser extension errors excluded).

## Defensive design
- No back-end, authentication, payment processing, personal-data persistence, API keys, analytics tracking or external form destinations.
- Local-only demo inputs; user text is safely rendered; CSV cleanup formula-leading cells escaped before export.
- Page-level content security policies and Vercel/Netlify response security headers prepared. Scripts limited to same-origin source and authored inline hash. Form submissions disabled by CSP.
- Reduced-motion support; legacy continuous demo animations capped and portfolio animation pause control provided.

## Limits
- Production deployment and actual response headers not verified until connected hosting account is available. This is a tested portfolio demonstration, not a security audit or guarantee of zero defects.
- Browser testing is Chromium desktop and embedded mobile-width, not a physical Android/iPhone nor independent Safari/Firefox accessibility audit.
- No real payment, reservation or backend integrations were requested for the fictional demos.
