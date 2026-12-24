# API contract

Use /api/v1. The live OpenAPI document at /openapi.json is authoritative for request bodies, fields and verbs. See /docs for an interactive client. Send Authorization Bearer with the current Supabase access token or the local demo token. Do not place tokens in URLs.

| Resource | Lifecycle |
|---|---|
| /projects | List, create, read, replace editable fields by PATCH and permanently delete |
| /requirements | Create manual drafts, generate with optional use_ai, edit, approve or reject |
| /architecture | Read or PUT nodes, flows and version. GET /revisions for snapshots |
| /reviews | Generate one question per component and rule, review with rationale |
| /risks | Assess a confirmed review, link approved requirements, inspect history or export CSV |
| /mitigations | Assign tasks, attach note evidence, close or reopen |
| /dashboard and /analytics | Current totals and severity distribution |
| /activity | Project event records |
| /reports | Create a snapshot, optionally request a summary draft first, list exports and download PDF |

All child resources are under /projects/{project_id}. PATCH takes the complete editable form for a record. Collection endpoints for child records accept offset, limit (1–1000), q, status, sort and descending. Use score sorting for risks. Created resources return 201 and successful deletion returns 204. Expect 401 for expired authentication, 404 for unavailable project records, 409 for conflicting writes, 422 for invalid fields and 429 for repeated expensive operations. Use X-Request-ID for diagnostics.

Scores equal likelihood × impact. Both inputs are integers from one through five. The project convention is Low 1–5, Medium 6–11, High 12–19 and Critical 20–25. A closed task leaves the original risk score intact until a reviewer reassesses it.
