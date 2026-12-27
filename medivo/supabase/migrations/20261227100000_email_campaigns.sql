-- One-off mails to account holders (e.g. a new-year greeting). Only the server (service role) reads these
-- tables: no policies, so students and visitors see nothing. A campaign is started with a one-time token
-- whose SHA-256 hash is stored here; each recipient gets at most one mail per campaign.

create table public.email_campaigns (
  slug text primary key,
  token_hash text not null,
  -- When the mails arrive (Resend schedules them); null = send immediately.
  scheduled_at timestamptz,
  started_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.email_campaign_sends (
  campaign text not null references public.email_campaigns (slug) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  resend_id text,
  created_at timestamptz not null default now(),
  primary key (campaign, user_id)
);

alter table public.email_campaigns enable row level security;
alter table public.email_campaign_sends enable row level security;
