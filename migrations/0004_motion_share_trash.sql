-- Read-only share links, and trash instead of an immediate delete.
alter table pages add column if not exists deleted_at timestamptz;
alter table pages add column if not exists share_token text;

create unique index if not exists pages_share_token_idx on pages (share_token) where share_token is not null;
create index if not exists pages_user_deleted_idx on pages (user_id) where deleted_at is not null;
