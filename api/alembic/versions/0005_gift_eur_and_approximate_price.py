"""gift EUR conversion, approximate price flag and exchange rates table

Revision ID: 0005
Revises: 0003
Create Date: 2026-11-29
"""

import sqlalchemy as sa

from alembic import op

revision = "0005"
down_revision = "0003"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.create_table(
        "exchange_rates",
        sa.Column("currency", sa.String(length=3), primary_key=True),
        sa.Column("rate", sa.Numeric(18, 6), nullable=False),
        sa.Column("rate_date", sa.Date(), nullable=False),
    )
    with op.batch_alter_table("gifts") as batch:
        batch.add_column(sa.Column("price_eur", sa.Numeric(10, 2), nullable=True))
        batch.add_column(sa.Column("old_price_eur", sa.Numeric(10, 2), nullable=True))
        batch.add_column(sa.Column("rate_date", sa.Date(), nullable=True))
        batch.add_column(sa.Column("is_price_approximate", sa.Boolean(), nullable=False, server_default=sa.false()))


def downgrade() -> None:
    with op.batch_alter_table("gifts") as batch:
        batch.drop_column("is_price_approximate")
        batch.drop_column("rate_date")
        batch.drop_column("old_price_eur")
        batch.drop_column("price_eur")
    op.drop_table("exchange_rates")
