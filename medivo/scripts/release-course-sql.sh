#!/usr/bin/env bash
# Prints the SQL that releases a course from `contentSoon` (src/lib/site.ts): everyone who bought it before
# the release gets their access period (4 months) counted from today instead of from their payment.
# Access is only ever lengthened, never shortened. Usage: scripts/release-course-sql.sh <course-slug> [months]
set -euo pipefail
slug="${1:?usage: $0 <course-slug> [months]}"
months="${2:-4}"
[[ "$slug" =~ ^[a-z0-9-]+$ ]] || { echo "invalid slug" >&2; exit 1; }
[[ "$months" =~ ^[0-9]+$ ]] || { echo "invalid months" >&2; exit 1; }
cat <<SQL
begin;
with c as (select id from public.courses where slug = '$slug'),
p as (
  update public.purchases
     set access_until = greatest(access_until, now() + interval '$months months')
   where course_id = (select id from c) and refunded_at is null and created_at <= now()
  returning id, access_until
)
update public.entitlements e
   set expires_at = greatest(e.expires_at, p.access_until)
  from p
 where e.purchase_id = p.id;
commit;
SQL
