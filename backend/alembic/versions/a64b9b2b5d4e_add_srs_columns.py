"""Add SRS columns and performance indexes

Revision ID: a64b9b2b5d4e
Revises: 99ba7bbadb00
Create Date: 2026-04-26 14:30:00.000000

"""
from typing import Sequence, Union

import sqlalchemy as sa

from alembic import op

# revision identifiers, used by Alembic.
revision: str = "a64b9b2b5d4e"
down_revision: Union[str, None] = "99ba7bbadb00"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    # 1. Add next_review column to review_states
    op.add_column("review_states", sa.Column("next_review", sa.DateTime(), nullable=True))

    # 2. Add performance indexes
    op.create_index(op.f("ix_folders_user_id"), "folders", ["user_id"], unique=False)
    op.create_index(op.f("ix_words_user_id"), "words", ["user_id"], unique=False)
    op.create_index(op.f("ix_words_part_of_speech"), "words", ["part_of_speech"], unique=False)
    op.create_index(op.f("ix_translations_word_id"), "translations", ["word_id"], unique=False)
    op.create_index(
        op.f("ix_translations_translation"), "translations", ["translation"], unique=False
    )
    op.create_index(
        op.f("ix_review_states_folder_id"), "review_states", ["folder_id"], unique=False
    )
    op.create_index(op.f("ix_review_states_score"), "review_states", ["score"], unique=False)
    op.create_index(
        op.f("ix_review_states_last_reviewed"), "review_states", ["last_reviewed"], unique=False
    )
    op.create_index(
        op.f("ix_review_states_next_review"), "review_states", ["next_review"], unique=False
    )
    op.create_index(op.f("ix_review_logs_word_id"), "review_logs", ["word_id"], unique=False)
    op.create_index(op.f("ix_review_logs_folder_id"), "review_logs", ["folder_id"], unique=False)
    op.create_index(
        op.f("ix_review_logs_reviewed_at"), "review_logs", ["reviewed_at"], unique=False
    )


def downgrade() -> None:
    op.drop_index(op.f("ix_review_logs_reviewed_at"), table_name="review_logs")
    op.drop_index(op.f("ix_review_logs_folder_id"), table_name="review_logs")
    op.drop_index(op.f("ix_review_logs_word_id"), table_name="review_logs")
    op.drop_index(op.f("ix_review_states_next_review"), table_name="review_states")
    op.drop_index(op.f("ix_review_states_last_reviewed"), table_name="review_states")
    op.drop_index(op.f("ix_review_states_score"), table_name="review_states")
    op.drop_index(op.f("ix_review_states_folder_id"), table_name="review_states")
    op.drop_index(op.f("ix_translations_translation"), table_name="translations")
    op.drop_index(op.f("ix_translations_word_id"), table_name="translations")
    op.drop_index(op.f("ix_words_part_of_speech"), table_name="words")
    op.drop_index(op.f("ix_words_user_id"), table_name="words")
    op.drop_index(op.f("ix_folders_user_id"), table_name="folders")
    op.drop_column("review_states", "next_review")
