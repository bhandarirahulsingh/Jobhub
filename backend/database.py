"""Use a private schema outside Supabase's public REST API."""
import os
from pathlib import Path
import psycopg
from psycopg.rows import dict_row

DB_PATH = "PostgreSQL"

class JobConnection(psycopg.Connection):
    def execute(self, *args, **kwargs):
        # Transaction pooling may switch servers after commit.
        if self.info.transaction_status == psycopg.pq.TransactionStatus.IDLE:
            super().execute("SET LOCAL search_path TO jobhub, pg_catalog")
            super().execute("SET LOCAL TIME ZONE 'UTC'")
        return super().execute(*args, **kwargs)


def get_db():
    conn = JobConnection.connect(os.environ["DATABASE_URL"], row_factory=dict_row,
                           connect_timeout=10, prepare_threshold=None)
    return conn

def init_db():
    with get_db() as conn:
        conn.execute("CREATE SCHEMA IF NOT EXISTS jobhub")
        conn.execute(Path(__file__).with_name("schema.sql").read_text(encoding="utf8"))

if __name__ == "__main__":
    from dotenv import load_dotenv
    load_dotenv()
    init_db()
