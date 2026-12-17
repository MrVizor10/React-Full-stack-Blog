# Deploy the blog from PowerShell

Run these commands from the root folder containing `api`, `client` and `package.json`. Use the CLI because
`client` is a separate Git working tree with uncommitted source files. The CLI
uploads local files and applies the ignore rules. Keep `.railwayignore` in place
to exclude local secrets, dependencies and uploaded images.

## First deployment

1. Install the CLI, sign in and create a project. Select your workspace if prompted.

   ```powershell
   npm.cmd install --global @railway/cli
   railway.cmd login
   railway.cmd init --name react-blog
   railway.cmd add --database mysql
   railway.cmd add --service web
   railway.cmd service web
   railway.cmd status
   ```

   For an existing project, use `railway.cmd link` in place of `init` and skip
   any services you already created. Confirm the selected service is `web`.
   The commands below assume the database service is named `MySQL`. If its
   name differs, change the service name inside the reference.

2. Attach storage to the web service and set its variables once. Keep the single
   quotes around the database reference so PowerShell passes it literally.

   ```powershell
   railway.cmd volume add --mount-path /data
   railway.cmd variable set --skip-deploys 'MYSQL_URL=${{MySQL.MYSQL_URL}}' NODE_ENV=production
   node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))" | railway.cmd variable set JWT_SECRET --stdin --skip-deploys
   ```

   Railway supplies `PORT` and `RAILWAY_VOLUME_MOUNT_PATH`. Keep the generated
   JWT secret across deployments so existing logins remain valid.

3. Wait for MySQL to be running, then deploy.

   ```powershell
   railway.cmd up --service web --detach
   railway.cmd open
   ```

   In the dashboard, check that the web deployment is active. Then generate a
   public HTTPS address for the web service.

   ```powershell
   railway.cmd domain --service web
   ```

4. Open the generated address. Check that `/health` returns `OK`, register
   an account, sign in and publish a post with an image. Refresh the post page.
   A new database starts empty. Existing local accounts, posts and uploads need
   a separate migration if you want to keep them.

## Later deployments

From the same folder, run `railway.cmd up --service web --detach`. Railway
runs the root `npm run build` script, which installs the API dependencies,
installs the client dependencies including Vite, and compiles React.
The root `npm start` creates missing tables without changing existing ones,
then starts Express. The compiled files, API and uploads share the same domain.
Set the web service's health check path to `/health` to check MySQL connectivity.

If startup fails, check the deployment logs in Railway. Verify the database
service name, its readiness and the web service's variable references.
For a missing frontend build, check that the root directory is the project
root and the local `client/package-lock.json` and `client/src` are present.

## Git and local development

`api/.env` is already tracked by Git. Before pushing, rotate credentials that
have been shared, run `git rm --cached -- api/.env` to keep the file locally
and review the staged removal. The ignore rules do not remove Git history.
The parent Git repository also stores only a pointer to `client`. Keep using
CLI deployments until the full frontend is available in your deployment source.

Use `npm run dev` locally with the existing `api/.env` database values. A local
server without `JWT_SECRET` generates a fresh secret on startup, so sign in
again after a restart or set a stable development secret in `api/.env`.

See the Railway docs for [CLI deployment](https://docs.railway.com/cli/up),
[MySQL](https://docs.railway.com/databases/mysql),
[variables](https://docs.railway.com/variables) and
[volumes](https://docs.railway.com/volumes).
