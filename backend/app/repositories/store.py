import os
from sqlalchemy import MetaData, create_engine, select, text
from sqlalchemy.exc import IntegrityError
from fastapi import HTTPException

engine = create_engine(os.environ["DATABASE_URL"], pool_pre_ping=True, hide_parameters=True)
meta = MetaData(schema="sentinal")

def reflect():
    meta.reflect(bind=engine)

def require(condition, detail="Record not found", status=404):
    if not condition:
        raise HTTPException(status, detail)

class Store:
    def __init__(self, connection, actor, project=None, write=False):
        self.c, self.actor, self.pid = connection, actor, project
        self.c.execute(text("set local role sentinal_api"))
        self.c.execute(text("select set_config('sentinal.actor',:uid,true)"), {"uid":str(actor)})
        self.c.execute(text("insert into sentinal.profiles(id) values (:uid) on conflict do nothing"), {"uid":actor})
        if project:
            stmt = self.query("projects", id=project)
            self.project = self.first(stmt.with_for_update() if write else stmt)

    def table(self, name):
        return meta.tables["sentinal."+name]

    def filters(self, name, values):
        if name=="projects":
            return dict(values, owner_id=self.actor)
        if name=="review_rules":
            return values
        require(self.pid or values.get('project_id'))
        return dict(values, project_id=self.pid or values['project_id'])

    def query(self, name, **filters):
        t = self.table(name)
        columns = [col for col in t.c if col.name!="document"]
        return select(*columns).filter_by(**self.filters(name,filters))

    def first(self, stmt):
        row = self.c.execute(stmt).mappings().first()
        require(row is not None)
        return dict(row)

    def one(self, table, **filters):
        return self.first(self.query(table,**filters))

    def rows(self, table, **filters):
        t = self.table(table)
        stmt = self.query(table,**filters).order_by(t.c.created_at.desc(),t.c.id)
        return [dict(r) for r in self.c.execute(stmt).mappings()]

    def save(self, table, data, key=None):
        t = self.table(table)
        if key:
            stmt = t.update().filter_by(**self.filters(table,dict(id=key))).values(**data)
        else:
            stmt = t.insert().values(**self.filters(table,data))
        return self.first(stmt.returning(*[c for c in t.c if c.name!="document"]))

    def remove(self, table, **filters):
        self.c.execute(self.table(table).delete().filter_by(**self.filters(table,filters)))

    def log(self, action, subject):
        self.save("audit_logs",dict(action=action,subject=subject,actor=self.actor))

    def pdf(self, key):
        t = self.table("report_exports")
        return self.first(select(t.c.document).where(t.c.project_id==self.pid,t.c.id==key))["document"]
