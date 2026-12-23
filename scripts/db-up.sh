#!/usr/bin/env bash
# Start local Postgres and wait until it accepts connections.
# Starts Docker (OrbStack or Docker Desktop) on macOS if it isn't running, and
# reuses an existing `chiro-houthulst-postgres` container instead of failing on
# a name conflict with `docker compose up`.
set -euo pipefail

CONTAINER=chiro-houthulst-postgres

wait_for() {
  local what=$1 seconds=$2
  shift 2
  for _ in $(seq "$seconds"); do
    "$@" >/dev/null 2>&1 && return 0
    sleep 1
  done
  echo "Timed out waiting for $what." >&2
  exit 1
}

# Start the Docker runtime the CLI's active context points at, so we never
# launch Docker Desktop for someone who uses OrbStack (or the other way round).
start_docker() {
  local context
  context=$(docker context show 2>/dev/null || echo default)
  case "$context" in
    orbstack) open -a OrbStack ;;
    desktop-linux) open -a Docker ;;
    colima*) colima start ;;
    *)
      # Unknown context: start whichever app is installed, OrbStack first.
      if open -Ra OrbStack 2>/dev/null; then
        open -a OrbStack
      elif open -Ra Docker 2>/dev/null; then
        open -a Docker
      else
        echo "Docker is not running and no OrbStack or Docker Desktop was found." >&2
        exit 1
      fi
      ;;
  esac
}

if ! docker info >/dev/null 2>&1; then
  if [[ "$(uname)" != "Darwin" ]]; then
    echo "Docker is not running. Start it and try again." >&2
    exit 1
  fi
  echo "Starting Docker ($(docker context show 2>/dev/null || echo default))..."
  start_docker
  wait_for Docker 90 docker info
fi

if docker container inspect "$CONTAINER" >/dev/null 2>&1; then
  docker start "$CONTAINER" >/dev/null
else
  docker compose up -d postgres
fi

wait_for Postgres 60 docker exec "$CONTAINER" pg_isready -U postgres
echo "Postgres is ready."
