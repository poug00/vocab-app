"""Add ON DELETE CASCADE to all foreign keys

The ORM relationships use passive_deletes=True, which delegates child cleanup to
the database. The original migrations created the foreign keys without
ON DELETE CASCADE, so deleting a reviewed word, a folder or a user failed in
production with a ForeignKeyViolation.

Revision ID: d96a1b2c3e4f
Revises: c85f0a1b2c3d
Create Date: 2026-12-27 12:00:00.000000

"""
from typing import Sequence, Union

import sqlalchemy as sa

from alembic import op

# revision identifiers, used by Alembic.
revision: str = "d96a1b2c3e4f"
down_revision: Union[str, None] = "c85f0a1b2c3d"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None

# (table, column, referred table)
FOREIGN_KEYS = [
    ("folders", "user_id", "users"),
    ("words", "user_id", "users"),
    ("translations", "word_id", "words"),
    ("word_folder", "word_id", "words"),
    ("word_folder", "folder_id", "folders"),
    ("review_states", "word_id", "words"),
    ("review_states", "folder_id", "folders"),
    ("review_logs", "word_id", "words"),
    ("review_logs", "folder_id", "folders"),
]


def _recreate_foreign_keys(ondelete: Union[str, None]) -> None:
    inspector = sa.inspect(op.get_bind())
    for table, column, referred in FOREIGN_KEYS:
        # Drop whatever constraint currently covers this column; the original
        # migrations left naming to Postgres, so look it up rather than assume.
        for fk in inspector.get_foreign_keys(table):
            if fk["constrained_columns"] == [column] and fk["referred_table"] == referred:
                op.drop_constraint(fk["name"], table, type_="foreignkey")
        op.create_foreign_key(
            f"{table}_{column}_fkey", table, referred, [column], ["id"], ondelete=ondelete
        )


def upgrade() -> None:
    _recreate_foreign_keys("CASCADE")


def downgrade() -> None:
    _recreate_foreign_keys(None)
