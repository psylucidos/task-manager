#!/usr/bin/env bash
#
# Build the task-manager image locally from a fresh clone of the main branch on
# GitHub, ship it to the server over SSH and swap the running container.
#
# All heavy work (npm installs, frontend + API builds) happens on this machine.
# The server only receives the finished image, then loads it and restarts one
# container, one step at a time.
#
# The current deployment keeps serving users until the new image is fully on
# the server. Only then is the container swapped, which takes a few seconds; nginx
# shows the maintenance page during the swap. If the new container doesn't come up
# healthy, the previous image is restored automatically.
#
#   npm run deploy                      # deploy main
#   npm run deploy -- --maintenance     # also keep maintenance mode on afterwards

source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

KEEP_MAINTENANCE=false
for arg in "$@"; do
  case "$arg" in
    --maintenance) KEEP_MAINTENANCE=true ;;
    *) fail "unknown option: $arg" ;;
  esac
done

command -v docker >/dev/null || fail "docker is not installed locally"
docker info >/dev/null 2>&1 || fail "the local docker daemon is not running"

WORK_DIR="$(mktemp -d)"
NEW_IMAGE=""
cleanup() {
  ssh_close
  rm -rf "$WORK_DIR"
  # The image now lives on the server; don't let builds pile up locally (build cache is kept).
  [[ -n "$NEW_IMAGE" ]] && docker rmi "$NEW_IMAGE" >/dev/null 2>&1 || true
}
trap cleanup EXIT

wait_healthy() {
  # Polls inside the server's shell so this is one ssh connection, not one per attempt.
  # Gives up early if the container has crashed and restarted (a healthy start never restarts).
  remote "for i in \$(seq 1 45); do
      docker exec '$CONTAINER_NAME' wget -q -O /dev/null http://127.0.0.1:$APP_PORT/api/health >/dev/null 2>&1 && exit 0
      [ \"\$(docker inspect -f '{{.RestartCount}}' '$CONTAINER_NAME' 2>/dev/null)\" != 0 ] && exit 1
      sleep 2
    done
    exit 1"
}

# ---------------------------------------------------------------------------
# 1. Preflight (read-only on the server)
log "Connecting to $DEPLOY_HOST (one SSH connection is reused for the whole deploy)"
ssh_open

log "Checking server"
remote "test -f '$DEPLOY_PATH/.env'" \
  || fail "$DEPLOY_PATH/.env is missing on the server. Create it from api/.env (see deploy/README.md)."
remote "docker compose version >/dev/null" \
  || fail "'docker compose' is not available on the server"

# ---------------------------------------------------------------------------
# 2. Fetch + build locally. The server is untouched and keeps serving the current version.
log "Fetching $BRANCH from $REPO_URL"
git clone --quiet --depth 1 --branch "$BRANCH" "$REPO_URL" "$WORK_DIR/src"
COMMIT="$(git -C "$WORK_DIR/src" rev-parse --short HEAD)"
NEW_IMAGE="$IMAGE_NAME:$COMMIT"
echo "Commit: $COMMIT"

log "Building $NEW_IMAGE locally for $PLATFORM"
docker buildx build \
  --platform "$PLATFORM" \
  --label "org.opencontainers.image.revision=$COMMIT" \
  --tag "$NEW_IMAGE" \
  --load \
  "$WORK_DIR/src"

# ---------------------------------------------------------------------------
# 3. Upload. Loading an image under a new tag doesn't affect the running container.
log "Uploading compose file and fallback maintenance page"
remote "mkdir -p '$DEPLOY_PATH/state' '$DEPLOY_PATH/public'"
upload "$WORK_DIR/src/deploy/docker-compose.yml" "$DEPLOY_PATH/docker-compose.yml"
upload "$WORK_DIR/src/api/assets/maintenance.html" "$DEPLOY_PATH/public/maintenance.html"

log "Transferring image to server (current deployment is still running)"
docker save "$NEW_IMAGE" | gzip -c | remote "gunzip -c | docker load"

# ---------------------------------------------------------------------------
# 4. Swap: keep the old image as :previous, point :latest at the new one, recreate.
log "Switching to $COMMIT"
remote "set -e
  cd '$DEPLOY_PATH'
  if docker image inspect '$IMAGE_NAME:latest' >/dev/null 2>&1; then
    docker tag '$IMAGE_NAME:latest' '$IMAGE_NAME:previous'
  fi
  docker tag '$NEW_IMAGE' '$IMAGE_NAME:latest'
  docker rmi '$NEW_IMAGE' >/dev/null
  docker compose up -d --remove-orphans"

log "Waiting for the new container to become healthy"
if ! wait_healthy; then
  warn "New container failed its health check. Last logs:"
  remote "docker logs --tail 50 '$CONTAINER_NAME'" || true

  if remote "docker image inspect '$IMAGE_NAME:previous' >/dev/null 2>&1"; then
    log "Rolling back to the previous image"
    remote "set -e
      cd '$DEPLOY_PATH'
      docker tag '$IMAGE_NAME:previous' '$IMAGE_NAME:latest'
      docker compose up -d --remove-orphans
      docker image prune -f >/dev/null"
    wait_healthy && warn "Rollback succeeded: the previous version is running again." \
      || warn "Rollback container is not healthy either. Check 'docker compose logs' on the server."
  fi
  fail "deploy of $COMMIT failed"
fi

# ---------------------------------------------------------------------------
# 5. Clean up images that are neither :latest nor :previous.
remote "docker image prune -f >/dev/null"

if $KEEP_MAINTENANCE; then
  remote "touch '$MAINTENANCE_FLAG'"
  log "Maintenance mode left ON (npm run maintenance:off to disable)"
elif remote "test -f '$MAINTENANCE_FLAG'"; then
  warn "Note: maintenance mode is ON (npm run maintenance:off to disable)"
fi

log "Deployed $COMMIT successfully"
