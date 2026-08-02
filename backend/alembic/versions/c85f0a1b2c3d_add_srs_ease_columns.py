"""Add ease_factor and interval_days to review_states

Revision ID: c85f0a1b2c3d
Revises: b74e9b2b5d4f
Create Date: 2026-08-02 15:00:00.000000

"""
from typing import Sequence, Union

import sqlalchemy as sa

from alembic import op

# revision identifiers, used by Alembic.
revision: str = "c85f0a1b2c3d"
down_revision: Union[str, None] = "b74e9b2b5d4f"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column(
        "review_states",
        sa.Column("ease_factor", sa.Float(), nullable=True, server_default="2.5"),
    )
    op.add_column(
        "review_states",
        sa.Column("interval_days", sa.Float(), nullable=True, server_default="0.0"),
    )


def downgrade() -> None:
    op.drop_column("review_states", "interval_days")
    op.drop_column("review_states", "ease_factor")
