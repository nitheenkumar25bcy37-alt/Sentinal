create role sentinal_api nologin nobypassrls;
grant sentinal_api to current_user;
create schema sentinal;
set search_path = sentinal;
grant usage on schema sentinal to sentinal_api;
create function actor() returns uuid language sql stable as $$ select nullif(current_setting('sentinal.actor',true),'')::uuid $$;

create table profiles (
 id uuid primary key default gen_random_uuid(),
 display_id text generated always as ('USR-' || upper(left(id::text,8))) stored unique,
 created_at timestamptz not null default now(),
 
 email text
);
alter table profiles enable row level security;
create policy scoped on profiles to sentinal_api using (id=actor()) with check (id=actor());
grant select,insert on profiles to sentinal_api;

create table projects (
 id uuid primary key default gen_random_uuid(),
 display_id text generated always as ('PRJ-' || upper(left(id::text,8))) stored unique,
 created_at timestamptz not null default now(),
 
 owner_id uuid not null references profiles(id), name text not null, description text not null, version integer not null default 0
);
alter table projects enable row level security;
create policy scoped on projects to sentinal_api using (owner_id=actor()) with check (owner_id=actor());
grant select,insert,update,delete on projects to sentinal_api;

create table project_assets (
 id uuid primary key default gen_random_uuid(),
 display_id text generated always as ('AST-' || upper(left(id::text,8))) stored unique,
 created_at timestamptz not null default now(),
 project_id uuid not null references projects on delete cascade, unique(project_id,id),
 name text not null, unique(project_id,name)
);
alter table project_assets enable row level security;
create policy scoped on project_assets to sentinal_api using (exists(select 1 from projects p where p.id=project_id and p.owner_id=actor())) with check (exists(select 1 from projects p where p.id=project_id and p.owner_id=actor()));
grant select,insert,update,delete on project_assets to sentinal_api;

create table security_goals (
 id uuid primary key default gen_random_uuid(),
 display_id text generated always as ('GOL-' || upper(left(id::text,8))) stored unique,
 created_at timestamptz not null default now(),
 project_id uuid not null references projects on delete cascade, unique(project_id,id),
 name text not null, unique(project_id,name)
);
alter table security_goals enable row level security;
create policy scoped on security_goals to sentinal_api using (exists(select 1 from projects p where p.id=project_id and p.owner_id=actor())) with check (exists(select 1 from projects p where p.id=project_id and p.owner_id=actor()));
grant select,insert,update,delete on security_goals to sentinal_api;

create table requirements (
 id uuid primary key default gen_random_uuid(),
 display_id text generated always as ('REQ-' || upper(left(id::text,8))) stored unique,
 created_at timestamptz not null default now(),
 project_id uuid not null references projects on delete cascade, unique(project_id,id),
 title text not null, category text not null, rationale text not null, source text not null check(source in ('Manual','AI','Template')), status text not null default 'Draft' check(status in ('Draft','Approved','Rejected'))
);
alter table requirements enable row level security;
create policy scoped on requirements to sentinal_api using (exists(select 1 from projects p where p.id=project_id and p.owner_id=actor())) with check (exists(select 1 from projects p where p.id=project_id and p.owner_id=actor()));
grant select,insert,update,delete on requirements to sentinal_api;

create table architecture_nodes (
 id uuid primary key default gen_random_uuid(),
 display_id text generated always as ('CMP-' || upper(left(id::text,8))) stored unique,
 created_at timestamptz not null default now(),
 project_id uuid not null references projects on delete cascade, unique(project_id,id),
 name text not null, kind text not null, x float8 not null, y float8 not null
);
alter table architecture_nodes enable row level security;
create policy scoped on architecture_nodes to sentinal_api using (exists(select 1 from projects p where p.id=project_id and p.owner_id=actor())) with check (exists(select 1 from projects p where p.id=project_id and p.owner_id=actor()));
grant select,insert,update,delete on architecture_nodes to sentinal_api;

create table architecture_edges (
 id uuid primary key default gen_random_uuid(),
 display_id text generated always as ('FLW-' || upper(left(id::text,8))) stored unique,
 created_at timestamptz not null default now(),
 project_id uuid not null references projects on delete cascade, unique(project_id,id),
 source uuid not null, foreign key(project_id,source) references architecture_nodes(project_id,id) on delete cascade, target uuid not null, foreign key(project_id,target) references architecture_nodes(project_id,id) on delete cascade, label text not null, unique(project_id,source,target,label)
);
alter table architecture_edges enable row level security;
create policy scoped on architecture_edges to sentinal_api using (exists(select 1 from projects p where p.id=project_id and p.owner_id=actor())) with check (exists(select 1 from projects p where p.id=project_id and p.owner_id=actor()));
grant select,insert,update,delete on architecture_edges to sentinal_api;

create table diagram_revisions (
 id uuid primary key default gen_random_uuid(),
 display_id text generated always as ('REV-' || upper(left(id::text,8))) stored unique,
 created_at timestamptz not null default now(),
 project_id uuid not null references projects on delete cascade, unique(project_id,id),
 version integer not null, snapshot jsonb not null, unique(project_id,version)
);
alter table diagram_revisions enable row level security;
create policy scoped on diagram_revisions to sentinal_api using (exists(select 1 from projects p where p.id=project_id and p.owner_id=actor())) with check (exists(select 1 from projects p where p.id=project_id and p.owner_id=actor()));
grant select,insert on diagram_revisions to sentinal_api;

create table review_rules (
 id uuid primary key default gen_random_uuid(),
 display_id text generated always as ('RUL-' || upper(left(id::text,8))) stored unique,
 created_at timestamptz not null default now(),
 
 category text not null unique, question text not null
);
alter table review_rules enable row level security;
create policy scoped on review_rules to sentinal_api using (true) with check (true);
grant select on review_rules to sentinal_api;

create table threat_reviews (
 id uuid primary key default gen_random_uuid(),
 display_id text generated always as ('THR-' || upper(left(id::text,8))) stored unique,
 created_at timestamptz not null default now(),
 project_id uuid not null references projects on delete cascade, unique(project_id,id),
 node_id uuid not null, foreign key(project_id,node_id) references architecture_nodes(project_id,id) on delete cascade, rule_id uuid not null references review_rules, category text not null, question text not null, status text not null default 'Pending' check(status in ('Pending','Confirmed','Dismissed')), notes text not null default '', unique(project_id,node_id,rule_id)
);
alter table threat_reviews enable row level security;
create policy scoped on threat_reviews to sentinal_api using (exists(select 1 from projects p where p.id=project_id and p.owner_id=actor())) with check (exists(select 1 from projects p where p.id=project_id and p.owner_id=actor()));
grant select,insert,update,delete on threat_reviews to sentinal_api;

create table risks (
 id uuid primary key default gen_random_uuid(),
 display_id text generated always as ('RSK-' || upper(left(id::text,8))) stored unique,
 created_at timestamptz not null default now(),
 project_id uuid not null references projects on delete cascade, unique(project_id,id),
 review_id uuid not null, foreign key(project_id,review_id) references threat_reviews(project_id,id) on delete cascade, unique(review_id), title text not null, likelihood int not null check(likelihood between 1 and 5), impact int not null check(impact between 1 and 5), score int generated always as (likelihood*impact) stored
);
alter table risks enable row level security;
create policy scoped on risks to sentinal_api using (exists(select 1 from projects p where p.id=project_id and p.owner_id=actor())) with check (exists(select 1 from projects p where p.id=project_id and p.owner_id=actor()));
grant select,insert,update,delete on risks to sentinal_api;

create table risk_requirements (
 id uuid primary key default gen_random_uuid(),
 display_id text generated always as ('LNK-' || upper(left(id::text,8))) stored unique,
 created_at timestamptz not null default now(),
 project_id uuid not null references projects on delete cascade, unique(project_id,id),
 risk_id uuid not null, foreign key(project_id,risk_id) references risks(project_id,id) on delete cascade, requirement_id uuid not null, foreign key(project_id,requirement_id) references requirements(project_id,id) on delete cascade, unique(risk_id,requirement_id)
);
alter table risk_requirements enable row level security;
create policy scoped on risk_requirements to sentinal_api using (exists(select 1 from projects p where p.id=project_id and p.owner_id=actor())) with check (exists(select 1 from projects p where p.id=project_id and p.owner_id=actor()));
grant select,insert,update,delete on risk_requirements to sentinal_api;

create table mitigations (
 id uuid primary key default gen_random_uuid(),
 display_id text generated always as ('MIT-' || upper(left(id::text,8))) stored unique,
 created_at timestamptz not null default now(),
 project_id uuid not null references projects on delete cascade, unique(project_id,id),
 risk_id uuid not null, foreign key(project_id,risk_id) references risks(project_id,id) on delete cascade, title text not null, assignee text not null, due date, status text not null default 'Open' check(status in ('Open','In progress','Closed'))
);
alter table mitigations enable row level security;
create policy scoped on mitigations to sentinal_api using (exists(select 1 from projects p where p.id=project_id and p.owner_id=actor())) with check (exists(select 1 from projects p where p.id=project_id and p.owner_id=actor()));
grant select,insert,update,delete on mitigations to sentinal_api;

create table mitigation_evidence (
 id uuid primary key default gen_random_uuid(),
 display_id text generated always as ('EVD-' || upper(left(id::text,8))) stored unique,
 created_at timestamptz not null default now(),
 project_id uuid not null references projects on delete cascade, unique(project_id,id),
 mitigation_id uuid not null, foreign key(project_id,mitigation_id) references mitigations(project_id,id) on delete cascade, note text not null
);
alter table mitigation_evidence enable row level security;
create policy scoped on mitigation_evidence to sentinal_api using (exists(select 1 from projects p where p.id=project_id and p.owner_id=actor())) with check (exists(select 1 from projects p where p.id=project_id and p.owner_id=actor()));
grant select,insert on mitigation_evidence to sentinal_api;

create table risk_history (
 id uuid primary key default gen_random_uuid(),
 display_id text generated always as ('HIS-' || upper(left(id::text,8))) stored unique,
 created_at timestamptz not null default now(),
 project_id uuid not null references projects on delete cascade, unique(project_id,id),
 risk_id uuid not null, foreign key(project_id,risk_id) references risks(project_id,id) on delete cascade, snapshot jsonb not null
);
alter table risk_history enable row level security;
create policy scoped on risk_history to sentinal_api using (exists(select 1 from projects p where p.id=project_id and p.owner_id=actor())) with check (exists(select 1 from projects p where p.id=project_id and p.owner_id=actor()));
grant select,insert on risk_history to sentinal_api;

create table audit_logs (
 id uuid primary key default gen_random_uuid(),
 display_id text generated always as ('LOG-' || upper(left(id::text,8))) stored unique,
 created_at timestamptz not null default now(),
 project_id uuid not null references projects on delete cascade, unique(project_id,id),
 actor uuid not null, action text not null, subject uuid not null
);
alter table audit_logs enable row level security;
create policy scoped on audit_logs to sentinal_api using (exists(select 1 from projects p where p.id=project_id and p.owner_id=actor())) with check (exists(select 1 from projects p where p.id=project_id and p.owner_id=actor()));
grant select,insert on audit_logs to sentinal_api;

create table report_exports (
 id uuid primary key default gen_random_uuid(),
 display_id text generated always as ('PDF-' || upper(left(id::text,8))) stored unique,
 created_at timestamptz not null default now(),
 project_id uuid not null references projects on delete cascade, unique(project_id,id),
 document bytea not null
);
alter table report_exports enable row level security;
create policy scoped on report_exports to sentinal_api using (exists(select 1 from projects p where p.id=project_id and p.owner_id=actor())) with check (exists(select 1 from projects p where p.id=project_id and p.owner_id=actor()));
grant select,insert on report_exports to sentinal_api;
create index project_owner on projects(owner_id);
create index audit_recent on audit_logs(project_id,created_at desc);
insert into review_rules(category,question) values
('Spoofing','How does {name} verify the identity of callers?'),
('Tampering','What protects changes to data handled by {name}?'),
('Repudiation','Which actions at {name} require attributable audit records?'),
('Information disclosure','Who may read sensitive data handled by {name}?'),
('Denial of service','What limits and recovery objectives apply to {name}?'),
('Elevation of privilege','How does {name} enforce least privilege for each operation?');
reset search_path;
