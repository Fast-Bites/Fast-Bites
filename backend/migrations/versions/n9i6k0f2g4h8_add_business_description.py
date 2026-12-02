"""add business description to restaurants

Revision ID: n9i6k0f2g4h8
Revises: m8h5j9e1f3g7
"""

from typing import Sequence, Union

from alembic import op

revision: str = "n9i6k0f2g4h8"
down_revision: Union[str, None] = "m8h5j9e1f3g7"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.execute("ALTER TABLE restaurants ADD COLUMN IF NOT EXISTS description text;")


def downgrade() -> None:
    op.execute("ALTER TABLE restaurants DROP COLUMN IF EXISTS description;")
