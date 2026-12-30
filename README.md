# სანის სამყარო · El mundo de Sani

Open index.html for solo play. Use ?lang=ka or ?lang=es. Saves and the gallery are local to the browser and origin. GitHub Pages serves the solo game only.

## Private multiplayer rooms

This copy is independent of the hosted game and contains no live database or credentials. With Node 24+ run **npm test** for offline room tests.

To host the full version in a separate Cloudflare account with Workers and D1, run the following in the project directory.

1. Run **npx wrangler@4 d1 create sani-world** and put its database_id into wrangler.jsonc.
2. Run **npx wrangler@4 d1 migrations apply sani-world --local** and **npx wrangler@4 dev** for local testing.
3. For publication run **npx wrangler@4 d1 migrations apply sani-world --remote** and then **npx wrangler@4 deploy**.

Keep room codes within the invited group. Do not commit .wrangler, .env, local databases, or access tokens. Do not point the existing domain at a second service while it is in use.

## Controls

Choose ტექნიკა / Máquinas to try machines. Save and launch from the gallery. Use WASD, F, C, Q/E, R/X, G and P or touch controls. Land before leaving the helicopter.
