"""Checks the schema produced by the Alembic migrations, not by create_all.

The rest of the suite builds its schema from the models with create_all, which
hides drift between models and migrations (e.g. foreign keys that cascade in the
models but not in production). These tests run `alembic upgrade head` against a
real Postgres database and are skipped unless MIGRATIONS_DATABASE_URL is set:

    MIGRATIONS_DATABASE_URL=postgresql://user:pw@localhost:5432/scratch_db pytest tests/test_migrations.py

The database is wiped, so never point this at real data.
"""

import os
from pathlib import Path

import pytest
from sqlalchemy import create_engine, inspect, text

from alembic import command
from alembic.config import Config

MIGRATIONS_DATABASE_URL = os.getenv("MIGRATIONS_DATABASE_URL")

pytestmark = pytest.mark.skipif(not MIGRATIONS_DATABASE_URL, reason="MIGRATIONS_DATABASE_URL not set")


@pytest.fixture(scope="module")
def migrated_engine():
    engine = create_engine(MIGRATIONS_DATABASE_URL)
    with engine.begin() as conn:
        conn.execute(text("DROP SCHEMA public CASCADE; CREATE SCHEMA public;"))

    backend_dir = Path(__file__).resolve().parent.parent
    cfg = Config(str(backend_dir / "alembic.ini"))
    cfg.set_main_option("script_location", str(backend_dir / "alembic"))
    # env.py reads the URL from settings (DATABASE_URL).
    previous = os.environ.get("DATABASE_URL")
    os.environ["DATABASE_URL"] = MIGRATIONS_DATABASE_URL
    try:
        command.upgrade(cfg, "head")
    finally:
        if previous is None:
            os.environ.pop("DATABASE_URL", None)
        else:
            os.environ["DATABASE_URL"] = previous

    yield engine
    engine.dispose()


def test_all_foreign_keys_cascade_on_delete(migrated_engine):
    from app.db.database import Base

    inspector = inspect(migrated_engine)
    for table in Base.metadata.sorted_tables:
        for fk in inspector.get_foreign_keys(table.name):
            ondelete = (fk.get("options") or {}).get("ondelete")
            assert ondelete == "CASCADE", f"{table.name}.{fk['constrained_columns']} has ondelete={ondelete!r}"
