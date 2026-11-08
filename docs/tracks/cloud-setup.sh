#!/bin/bash
# The robotheca-tracks cloud environment's setup script (runs as root before
# each session; the owner pastes it into the environment's settings).
# pgvector 0.8.7 for PostgreSQL 16, the version the server and GitHub's full
# check use (pgvector/pgvector:0.8.7-pg17-bookworm): the migrations need
# halfvec (0.7 or later) and Ubuntu's package is 0.6.0. Built from the
# pgvector project's own repository on GitHub, as track C did on 2026-11-08.
set -euo pipefail

apt-get update
apt-get install -y --no-install-recommends build-essential ca-certificates git postgresql-server-dev-16

src="$(mktemp -d)"
git clone --quiet --depth 1 --branch v0.8.7 https://github.com/pgvector/pgvector.git "$src"
make -C "$src" PG_CONFIG=/usr/lib/postgresql/16/bin/pg_config
make -C "$src" PG_CONFIG=/usr/lib/postgresql/16/bin/pg_config install

# Should print: default_version = '0.8.7'
grep default_version /usr/share/postgresql/16/extension/vector.control
