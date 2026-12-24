# SENTINAL · Security Starts Before Code.

ICS226 secure software engineering workspace. The application uses SENTINAL as specified in the implementation brief. The separately maintained project overview uses SENTINEL.

## Windows quick start

Install Git and Docker Desktop with Linux containers enabled. Start Docker Desktop. In PowerShell, run the following once from outside the destination folder.

```powershell
$destination = Join-Path ([Environment]::GetFolderPath('Desktop')) 'sentinel'
git clone https://github.com/nitheenkumar25bcy37-alt/Sentinal.git $destination
Set-Location -LiteralPath $destination
.\start-demo.ps1
```

For an existing clone, run the last command from the repository root. The script creates a local .env with two independently generated database passwords if missing. It never overwrites an existing .env. Alternatively copy .env.example to .env, supply two distinct random hexadecimal passwords and run `docker compose up -d --build`. Preserve those passwords while reusing the database volume.

Open [SENTINAL](http://localhost:3000) and select **Explore Demo**. Use fictional information only. Each guest starts with a separate two-hour session. Refreshing loses the in-memory session. The database volume retains records, so delete demo projects before leaving if required. The demo does not need Supabase or AI keys. Account sign-in needs configured Supabase Auth.

- [API documentation](http://localhost:8000/docs)
- [Service readiness](http://localhost:8000/api/v1/ready)
- Use `docker compose ps -a` and `docker compose logs api migrate web` to diagnose startup. The migration container should exit with code 0.
- Stop with `docker compose down`. The database volume is retained.

## Hosted installation

1. Use a dedicated Supabase PostgreSQL database. Keep the sentinal schema outside the PostgREST exposed schemas. Configure email/password Auth and confirmation URLs in Supabase.
2. From backend with Python 3.12, install `pip install -r requirements.txt`. Set MIGRATION_URL to the administrative SQLAlchemy URL using postgresql+psycopg and a TLS connection. Run `alembic upgrade head` once per database. The initial migration creates the schema, a restricted role, RLS policies and the six STRIDE rules. Use a database account with role creation rights. Do not also run the raw SQL on the same database.
3. Create a dedicated LOGIN with NOSUPERUSER NOBYPASSRLS and an independently stored random password, then grant sentinal_api to it. Configure DATABASE_URL with this login. Use the direct or session pool connection. Give the migration account no role in request handling.
4. On Render, build the repository root with backend/Dockerfile, set DATABASE_URL, SUPABASE_URL, SUPABASE_ANON_KEY, WEB_ORIGINS (comma-separated exact frontend origins, no trailing slash) and ALLOW_DEMO=false. Use /api/v1/ready for readiness. The image reads PORT. Terminate TLS at the host and set a 512000-byte request limit.
5. In Vercel use frontend as the root, Node 22, npm ci and npm run build. Set NEXT_PUBLIC_API_URL to the HTTPS backend origin without /api/v1, NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to the same project's public settings. Rebuild after changing public variables. Never set privileged keys on the web service.
6. Optionally set LLM_URL to an HTTPS chat-completions endpoint, LLM_MODEL and LLM_KEY on the backend. The default provider expects JSON object mode. Missing or invalid responses trigger templates. Obtain project approval for any external data transfer.
7. Verify registration, email confirmation, sign-in, cross-account separation, project deletion, PDF access and the effective frontend origin before giving users access. Use a shared rate limiter and define deletion, backup and recovery policies before scaling.

See [architecture](docs/architecture/design.md), [database](docs/database/relationships.md), [API](docs/api/contract.md), [security](docs/security/controls.md), [testing](docs/testing/verification.md) and [presentation](docs/presentation/demo.md).
