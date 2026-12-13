# QueueNova Web — React migration

The client is now React JSX with React Router (hash-based), React state/hooks, reusable form and UI components, and a Vite build. The original Midnight Nova stylesheet, Nova Spark logo, API contracts, server authorization, MongoDB schemas, Socket.IO protocol and Gemini implementation are retained. The former vanilla frontend entry and five rendering modules are removed. The workspace data loaders and action dispatch logic have been ported to React views instead of being replaced with a reduced feature set.

## Existing Windows installation (recommended)

1. Stop the running QueueNova server with Ctrl+C, answering Y if prompted. Keep MongoDB running.
2. In the existing Web project, run `git status`. Make sure the working tree is clean; review any untracked files before removing them. Then use `git switch -c react-migration` (or `git switch react-migration` if already created). Leave `main` untouched.
3. Extract this ZIP to a separate directory. From the extracted folder containing `Apply-React-Migration.ps1`, run:

   ```powershell
   powershell -NoProfile -ExecutionPolicy Bypass -File .\Apply-React-Migration.ps1
   ```

   The default target is `C:\Users\User\Downloads\QueueNova_Web_Complete\QueueNova-Web`. If necessary, append `-Target "C:\your\QueueNova-Web"`. The script checks the target package, branch and clean working tree, copies only migration files, and removes the six obsolete frontend files. It never copies or replaces `.env` or the local database. It does not change the Git remote or commit history. If you prefer manual application, copy the contents of the ZIP into the existing Web project (never replace `.env` or `.git`) and remove only `public/index.html` and the five old JS modules in `public/js/`.
4. Return to the existing Web project:

   ```powershell
   cd "C:\Users\User\Downloads\QueueNova_Web_Complete\QueueNova-Web"
   npm.cmd install
   npm.cmd run build
   npm.cmd test
   npm.cmd run test:frontend
   npm.cmd audit
   npm.cmd start
   ```

   Use Node.js 22.12+ (your existing Node 24 is suitable). The uploaded GitHub lockfile is retained as the pre-migration dependency baseline; `npm install` updates it for React, React DOM, React Router and Vite. Do not use `npm ci` until that lockfile has been regenerated. The npm registry was inaccessible during artifact preparation, so actual dependency installation and Vite build are not verified here. The prior zero-vulnerability audit does not automatically apply to new dependencies.
5. Visit http://localhost:5000. Your existing MongoDB database, users, password, API key and service records remain unchanged. **Do not reseed the database.** `npm.cmd run dev` also builds the client and starts the backend watcher; after frontend edits rebuild/restart it.
6. Verify the customer/staff/admin workflows, real-time status changes, booking, QR, charts, reports, Nova AI, theme switching and responsive UI. The fixture test is not an end-to-end browser or database test.
7. Check `git status` and `git diff --stat`, verify `.env` remains ignored (`git check-ignore .env`), and stage and commit once the new application is tested. Push the migration branch first (`git push -u origin react-migration`). Merge into `main` only after successful verification.

## Rollback

If migration is not yet committed, keep the files or commit them on the migration branch before switching to main; do not discard unrelated changes. The original `main` remains available. To run the original, switch to `main` after saving your migration work, run `npm.cmd install`, `npm.cmd run build`, and `npm.cmd start`. Keep the same `.env` and MongoDB.

## New installation

The ZIP is also a complete source tree. For a fresh installation use the README instructions and `setup.bat`. This route requires configuring MongoDB and Gemini locally; it is not necessary for an existing working installation.

## Verification scope

Seven backend tests passed. The JSX files were syntax-checked with the available TypeScript transpiler; 52 public, authentication, and workspace view cases were structurally evaluated against fixtures using a local compatibility harness. The React 19 + Vite SSR test is included for local execution. Actual React 19 install/build, browser interaction, MongoDB integration and Gemini runtime need local verification. See `docs/VERIFICATION.md`.
