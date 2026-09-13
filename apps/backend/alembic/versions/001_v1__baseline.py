"""V1__baseline

Revision ID: 001_v1__baseline
Revises: 
Create Date: 2026-07-24 12:18:00.000000

"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa

# revision identifiers, used by Alembic.
revision: str = "001_v1__baseline"
down_revision: Union[str, None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Establish project baseline schema without application entities."""
    pass


def downgrade() -> None:
    """Revert baseline migration."""
    pass
