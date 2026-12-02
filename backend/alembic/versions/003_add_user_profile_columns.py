"""Add avatar_url and settings columns to users table

Revision ID: 003_add_user_profile_columns
Revises: 002_add_ai_provider_tables
Create Date: 2026-11-29 20:36:00.000000

"""
from typing import Sequence, Union
from alembic import op
import sqlalchemy as sa

# revision identifiers, used by Alembic.
revision: str = '003_add_user_profile_columns'
down_revision: Union[str, None] = '002_add_ai_provider_tables'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    op.add_column('users', sa.Column('avatar_url', sa.String(length=512), nullable=True))
    op.add_column('users', sa.Column('settings', sa.JSON(), nullable=True))


def downgrade() -> None:
    op.drop_column('users', 'settings')
    op.drop_column('users', 'avatar_url')
