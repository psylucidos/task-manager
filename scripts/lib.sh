# Shared config and helpers for the deploy/maintenance scripts. Sourced, not run.
# Config is read from .deploy.env in the repo root (see .deploy.env.example).

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
CONFIG_FILE="$ROOT_DIR/.deploy.env"

if [[ -f "$CONFIG_FILE" ]]; then
  set -a
  # shellcheck disable=SC1090
  source "$CONFIG_FILE"
  set +a
fi

: "${DEPLOY_HOST:?DEPLOY_HOST is not set. Copy .deploy.env.example to .deploy.env and fill it in.}"
DEPLOY_PATH="${DEPLOY_PATH:-/opt/task-manager}"
REPO_URL="${REPO_URL:-https://github.com/psylucidos/task-manager.git}"
BRANCH="${BRANCH:-main}"
PLATFORM="${PLATFORM:-linux/amd64}"

IMAGE_NAME="task-manager"
CONTAINER_NAME="task-manager"
APP_PORT=8070
MAINTENANCE_FLAG="$DEPLOY_PATH/state/maintenance.flag"

log() { printf '\n\033[1;34m==> %s\033[0m\n' "$*"; }
warn() { printf '\033[1;33m%s\033[0m\n' "$*" >&2; }
fail() { printf '\n\033[1;31mERROR: %s\033[0m\n' "$*" >&2; exit 1; }

remote() { ssh "$DEPLOY_HOST" "$@"; }
