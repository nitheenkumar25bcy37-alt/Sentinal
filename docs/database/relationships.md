# Storage model

The migration in supabase/migrations is the canonical PostgreSQL schema. All seventeen tables have UUID keys, generated display codes and timestamptz creation times. Every project child also has a unique (project_id, id) key. Composite references prevent links between projects even when a person owns both.

```mermaid
erDiagram
    profiles ||--o{ projects : owns
    projects ||--o{ security_goals : defines
    projects ||--o{ project_assets : protects
    projects ||--o{ requirements : specifies
    projects ||--o{ architecture_nodes : contains
    architecture_nodes ||--o{ architecture_edges : sends
    architecture_nodes ||--o{ architecture_edges : receives
    projects ||--o{ diagram_revisions : snapshots
    architecture_nodes ||--o{ threat_reviews : reviewed
    review_rules ||--o{ threat_reviews : prompts
    threat_reviews ||--o| risks : informs
    risks ||--o{ risk_requirements : links
    requirements ||--o{ risk_requirements : addresses
    risks ||--o{ risk_history : tracks
    risks ||--o{ mitigations : reduces
    mitigations ||--o{ mitigation_evidence : supports
    projects ||--o{ audit_logs : records
    projects ||--o{ report_exports : exports
```

The SQL seed is part of revision 001. The Compose init script creates the runtime login. The demo creates a project, five components and four flows through the same API as other users. No approval or assessment is seeded.

Project deletion cascades to all children including historical records and PDFs. Archive reports first where retention is required. Deleting a Supabase identity is separate from deleting its project data. Profiles use the verified UUID without an auth.users FK so the same schema supports isolated demo identities.
