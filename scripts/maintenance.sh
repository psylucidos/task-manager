#!/usr/bin/env bash
#
# Toggle maintenance mode on the server without restarting anything.
# While on, the app serves the maintenance page and the API returns 503.
#
#   npm run maintenance:on | maintenance:off | maintenance:status

source "$(dirname "${BASH_SOURCE[0]}")/lib.sh"

case "${1:-status}" in
  on)
    remote "mkdir -p '$DEPLOY_PATH/state' && touch '$MAINTENANCE_FLAG'"
    log "Maintenance mode ON"
    ;;
  off)
    remote "rm -f '$MAINTENANCE_FLAG'"
    log "Maintenance mode OFF"
    ;;
  status)
    if remote "test -f '$MAINTENANCE_FLAG'"; then
      log "Maintenance mode is ON"
    else
      log "Maintenance mode is OFF"
    fi
    ;;
  *)
    fail "usage: maintenance.sh on|off|status"
    ;;
esac
