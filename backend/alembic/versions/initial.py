from pathlib import Path
from alembic import op

revision = "001"
down_revision = None

def upgrade():
    sql = Path(__file__).resolve().parents[3] / "supabase/migrations/001_initial.sql"
    op.get_bind().exec_driver_sql(sql.read_text())

def downgrade():
    raise RuntimeError("Restore a verified backup for a destructive rollback")
