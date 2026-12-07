"""track vendor onboarding completion and catalog skips

Revision ID: o1j7k3l5m9n2
Revises: n9i6k0f2g4h8
"""

from typing import Sequence, Union

from alembic import op

revision: str = "o1j7k3l5m9n2"
down_revision: Union[str, None] = "n9i6k0f2g4h8"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.execute(
        """
        ALTER TABLE restaurants
            ADD COLUMN IF NOT EXISTS business_details_submitted_at timestamptz NULL,
            ADD COLUMN IF NOT EXISTS catalog_setup_skipped_at timestamptz NULL;
        """
    )
    op.execute(
        """
        UPDATE restaurants
        SET business_details_submitted_at = COALESCE(verification_submitted_at, created_at, NOW())
        WHERE business_details_submitted_at IS NULL
          AND business_type IS NOT NULL
          AND (
              phone IS NOT NULL
              OR verification_submitted_at IS NOT NULL
              OR business_verified IS TRUE
          );
        """
    )


def downgrade() -> None:
    op.execute(
        """
        ALTER TABLE restaurants
            DROP COLUMN IF EXISTS catalog_setup_skipped_at,
            DROP COLUMN IF EXISTS business_details_submitted_at;
        """
    )
