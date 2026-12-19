#!/usr/bin/env bash
# Runs schema + migration + RLS tests against a throw-away local Postgres.
# Usage: PGBIN=/usr/lib/postgresql/16/bin ./supabase/tests/run-local.sh
set -euo pipefail
cd "$(dirname "$0")/../.."
PGBIN="${PGBIN:-/usr/lib/postgresql/16/bin}"
DIR="$(mktemp -d)"; chown postgres "$DIR" 2>/dev/null || true
su postgres -c "$PGBIN/initdb -D $DIR/data >/dev/null && $PGBIN/pg_ctl -D $DIR/data -o '-p 54399 -k $DIR' -l $DIR/log -w start >/dev/null"
trap 'su postgres -c "$PGBIN/pg_ctl -D $DIR/data -m immediate stop >/dev/null" || true' EXIT
PSQL="su postgres -c"
run() { $PSQL "$PGBIN/psql -h $DIR -p 54399 -v ON_ERROR_STOP=1 -q -d postgres -f $1"; }
chmod -R a+rX supabase
run supabase/tests/stubs.sql
run supabase/schema.sql
run supabase/tests/seed_pre.sql
run supabase/migrations/0002_backend_upgrade.sql
run supabase/migrations/0002_backend_upgrade.sql   # idempotency check
run supabase/tests/rls_test.sql
run supabase/seed.sql
run supabase/seed.sql   # seed is re-runnable
echo "ALL SQL CHECKS PASSED"
