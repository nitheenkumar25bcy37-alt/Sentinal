# Verification

Run integration tests only against an isolated PostgreSQL database. Set MIGRATION_URL and DATABASE_URL to disposable test connections, ALLOW_DEMO=true and leave external provider credentials unset. From backend run alembic upgrade head and python -m pytest -q. From frontend run npm ci, npm test and npm run build. The browser suite requires Playwright for Python and Chrome, a running Uvicorn API on 8000 and the built web app on 3000. Run python tests/demo.py from frontend.

The GitHub workflow exercises schema creation, RLS reads from a second identity, scoring, evidence rules, report bytes, a desktop browser journey and a mobile layout check. The Compose job checks startup using separate runtime and migration credentials.

Before a class demonstration, check sign-in with a real Supabase test account if enabled. Review keyboard focus, contrast, expired sessions, long names, non-Latin PDF output, slow connections and concurrent edits. Inspect downloaded reports for the intended project. A passing demo does not certify hosted deployment, privacy compliance or external model quality.
