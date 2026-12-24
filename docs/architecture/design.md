# Module boundaries

The Next.js App Router mounts the landing page and an authenticated React workspace. TanStack Query caches server responses until mutation or sign-out. Zustand holds editor and layout flags. React Flow manages local changes until a versioned PUT. The UI uses Tailwind and a local shadcn-style Button with Radix Slot and CVA. React Hook Form and Zod handle dialogs. Recharts derives counts from the project summary.

FastAPI exposes one versioned router. Request models reject extra fields. A scoped dependency verifies the session and opens one SQLAlchemy transaction. Store applies project filters under a restricted PostgreSQL role. Workflow functions enforce transitions. ReportLab renders stored snapshots and the provider adapter returns validated drafts.

```mermaid
flowchart TD
  A[Next.js workspace] --> B[Supabase Auth]
  A --> C[FastAPI]
  C --> B
  C --> D[Project transaction]
  D --> E[PostgreSQL RLS]
  D --> F[Review and risk services]
  D --> G[ReportLab]
  D --> H{AI requested}
  H -->|Yes| I[Validated provider response]
  H -->|Unavailable| J[Templates]
  I --> K[Human review]
  J --> K
```

Each project write locks its project row. Diagram updates require the current version. A stale write returns 409. Reviewed nodes retain their names and types to preserve historical meaning. Adding or changing a flow warrants revisiting prior review decisions manually. Current rules ask six component questions and do not infer issues from traffic or live infrastructure.

The academic deployment targets one API instance and small models. List operations currently page after loading project records. For larger projects move pagination into SQL, avoid fetching all revisions on opening a workspace and store exports under scoped object-storage policies.
