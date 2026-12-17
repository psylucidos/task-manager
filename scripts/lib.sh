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

# ---------------------------------------------------------------------------
# SSH connection reuse
#
# Every ssh/scp call goes through one shared ("multiplexed") connection, so the SSH
# key is only unlocked once per run instead of once per command. The connection is
# opened by ssh_open (or by the first remote/upload call) and closed by ssh_close,
# which runs on exit. Scripts that set their own EXIT trap must call ssh_close in it.
#
# The socket lives in a short /tmp path because unix socket paths are length-limited.
SSH_CONTROL_DIR="$(mktemp -d /tmp/tm-ssh.XXXXXX)"
SSH_OPTS=(
  -o ControlMaster=auto
  -o "ControlPath=$SSH_CONTROL_DIR/%C"
  -o ControlPersist=yes
  # keep the shared connection alive while the image builds locally
  -o ServerAliveInterval=30
  -o ServerAliveCountMax=10
)

ssh_open() {
  ssh "${SSH_OPTS[@]}" -MNf "$DEPLOY_HOST" || fail "could not connect to $DEPLOY_HOST"
}

ssh_close() {
  ssh "${SSH_OPTS[@]}" -O exit "$DEPLOY_HOST" >/dev/null 2>&1 || true
  rm -rf "$SSH_CONTROL_DIR"
}
trap ssh_close EXIT

remote() { ssh "${SSH_OPTS[@]}" "$DEPLOY_HOST" "$@"; }

# upload <local file> <remote path>
upload() { scp -q "${SSH_OPTS[@]}" "$1" "$DEPLOY_HOST:$2"; }
