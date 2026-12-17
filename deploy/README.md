# Deployment

The whole app (React frontend + NestJS API) runs as one docker container on port
**8070**, behind nginx on `taskmanager.psylucidos.xyz`:

| Path          | Served by                   |
| ------------- | --------------------------- |
| `/`           | built React app (SPA)       |
| `/api/...`    | NestJS API                  |
| `/socket.io/` | websockets (`/api` namespace) |

## Deploying

```sh
npm run deploy
```

This runs `scripts/deploy.sh`, which works **one step at a time**:

1. Checks the server is ready (read-only).
2. Clones `main` from GitHub into a temp directory (only committed and pushed work gets deployed).
3. Builds the image **locally** as `task-manager:<commit>`. All npm installs and compilation happen on your machine.
4. Streams the image to the server over SSH (`docker save | gzip | ssh … docker load`), along with the compose file and a copy of the maintenance page for nginx.
5. Swaps containers: the running image is kept as `task-manager:previous`, the new one becomes `task-manager:latest`, and `docker compose up -d` recreates the container.
6. Waits for `/api/health`. If the new container doesn't become healthy, it **rolls back to `:previous` automatically** and the deploy fails.

**The current version keeps serving users through steps 1–4.** The only downtime is the
few seconds in step 5 while the container restarts, and nginx shows the maintenance page then.
The server never builds anything.

Options:

```sh
npm run deploy -- --maintenance   # deploy and leave maintenance mode on afterwards
```

## Maintenance mode

```sh
npm run maintenance:on       # app serves the maintenance page, API returns 503
npm run maintenance:off
npm run maintenance:status
```

This toggles `$DEPLOY_PATH/state/maintenance.flag` on the server. The file is mounted into the
container, and the app checks for it on every request, so no restart is needed. While it's on:

- Every page returns the maintenance page (`api/assets/maintenance.html`) with a 503.
- `/api/*` returns 503 JSON with an `X-Maintenance` header. Open tabs see this on their
  next request and reload into the maintenance page.
- `/api/health` keeps answering. The maintenance page polls it and reloads itself once maintenance is off.

The same page is served by nginx whenever the container is unreachable (502/504), e.g. during a deploy's swap.

## Rolling back manually

```sh
cd /opt/task-manager
docker tag task-manager:previous task-manager:latest && docker compose up -d
```

## Local requirements

- Docker running locally (with buildx, which Docker Desktop includes)
- SSH key access to the server
- `.deploy.env` in the repo root (copy `.deploy.env.example`)

### SSH passphrase prompts

The scripts reuse one SSH connection per run, so a passphrase-protected key is asked for
**once** per deploy (or per maintenance command). The deploy asks right at the start, before
the local build.

To skip the prompt entirely on macOS, store the passphrase in the keychain once:

```sh
ssh-add --apple-use-keychain ~/.ssh/id_ed25519
```

Then add this to `~/.ssh/config` so it's loaded automatically after a reboot:

```
Host *
  UseKeychain yes
  AddKeysToAgent yes
```

## One-time server setup

1. Install Docker Engine and the compose plugin (`docker compose version` should work), and let the SSH user run `docker`.
2. Create the deploy directory and the app's env file:

   ```sh
   sudo mkdir -p /opt/task-manager && sudo chown $USER /opt/task-manager
   cp /path/to/current/api/.env /opt/task-manager/.env
   ```

   In that `.env`:
   - Set `FRONTEND_URL=https://taskmanager.psylucidos.xyz`.
   - `PORT` is overridden to 8070 by the compose file, so it doesn't matter.
   - PostgreSQL stays on the host. The container uses host networking, so the default `DB_HOST=localhost` still works.

3. Install the nginx config:

   ```sh
   sudo cp deploy/nginx/taskmanager.conf /etc/nginx/sites-available/<existing file>
   sudo nginx -t && sudo systemctl reload nginx
   ```

   The `@maintenance` fallback reads `/opt/task-manager/public/maintenance.html`. Adjust it if you use a
   different `DEPLOY_PATH`. nginx needs read access to that directory, so keep `.env` itself `chmod 600`.
   The old `/var/www/taskmanager.psylucidos.xyz/maintenance.flag` is no longer used.

4. Stop the old processes on ports 8000 and 8001 (pm2 or similar) once the container is up.

## Useful commands (on the server)

```sh
cd /opt/task-manager
docker compose logs -f          # follow logs
docker compose restart          # restart
docker compose down             # stop
```
