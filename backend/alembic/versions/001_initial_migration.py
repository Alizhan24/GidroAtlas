"""Initial migration

Revision ID: 001_initial
Revises: 
Create Date: 2024-01-01 00:00:00.000000

"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

# revision identifiers, used by Alembic.
revision = '001_initial'
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    # Create users table
    op.create_table(
        'users',
        sa.Column('id', postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column('login', sa.String(), nullable=False),
        sa.Column('password_hash', sa.String(), nullable=False),
        sa.Column('role', sa.Enum('GUEST', 'EXPERT', name='userrole'), nullable=False),
    )
    op.create_index(op.f('ix_users_login'), 'users', ['login'], unique=True)
    
    # Create water_resources table
    op.create_table(
        'water_resources',
        sa.Column('id', postgresql.UUID(as_uuid=True), primary_key=True),
        sa.Column('name', sa.String(), nullable=False),
        sa.Column('region', sa.String(), nullable=False),
        sa.Column('resource_type', sa.Enum('LAKE', 'CANAL', 'RESERVOIR', name='resourcetype'), nullable=False),
        sa.Column('water_type', sa.Enum('FRESH', 'SALT', name='watertype'), nullable=False),
        sa.Column('fauna', sa.Boolean(), nullable=False, server_default='false'),
        sa.Column('passport_date', sa.Date(), nullable=True),
        sa.Column('technical_condition', sa.Integer(), nullable=False),
        sa.Column('latitude', sa.Float(), nullable=False),
        sa.Column('longitude', sa.Float(), nullable=False),
        sa.Column('pdf_url', sa.String(), nullable=True),
    )
    op.create_index(op.f('ix_water_resources_name'), 'water_resources', ['name'], unique=False)
    op.create_index(op.f('ix_water_resources_region'), 'water_resources', ['region'], unique=False)


def downgrade() -> None:
    op.drop_index(op.f('ix_water_resources_region'), table_name='water_resources')
    op.drop_index(op.f('ix_water_resources_name'), table_name='water_resources')
    op.drop_table('water_resources')
    op.drop_index(op.f('ix_users_login'), table_name='users')
    op.drop_table('users')
    op.execute('DROP TYPE IF EXISTS watertype')
    op.execute('DROP TYPE IF EXISTS resourcetype')
    op.execute('DROP TYPE IF EXISTS userrole')

