# სანის სამყარო · El mundo de Sani

[ქართული](https://sani.avma.ge/?lang=ka) · [Español](https://sani.avma.ge/?lang=es) · [Deployment history](https://github.com/amachitadze/saniworld/actions/workflows/sani-world.yml)

## Updating the live game

The complete playable game, including both languages, is in `index.html`. Keep scripts and assets inline. The current limit is 1,500,000 bytes.

1. Merge changes into `main`. Every push triggers the **Sani World** workflow.
2. GitHub Actions runs the room tests and checks the game script syntax. If the checks pass, a separate job publishes the tested HTML with a short-lived GitHub identity tied to the file contents.
3. Open or refresh the game. Existing sessions stay open. [Check the live revision](https://sani.avma.ge/api/version) against the commit on GitHub.

If a check fails, the last published game remains available. To roll back, revert the game change on `main`. A new push generates a new deployment. To republish the latest revision, use **Actions → Sani World → Run workflow** on `main`.

Only trusted maintainers should have write access to `main`. The hosted service accepts this repository's production workflow only. Renaming the repository, workflow file or branch requires updating the hosting configuration first.

The multiplayer service is deployed separately. The pipeline tests `worker/rooms.js` but does not deploy server code, database migrations, or hosting configuration. Coordinate server changes before changing the game protocol.

## Local play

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
