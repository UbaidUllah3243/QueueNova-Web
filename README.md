# QueueNova — Waiting, reinvented.

An independent full-stack automotive service center website using React.js, React Router, Vite, CSS3, Tailwind CSS, Node.js, Express, Mongoose/MongoDB, Socket.IO, Chart.js, QR utilities and the Gemini REST API. It adopts the Nova Spark branding and Midnight Nova palette from the supplied interactive mobile reference, but uses a responsive desktop-first web layout. A MERN stack application; no Firebase dependency.

## Migrating an existing QueueNova Web installation

See `REACT-MIGRATION.md`. This release uses the same `.env`, database URI, seeded accounts and Gemini provider as the vanilla release. Do not reseed an existing database. Work on a separate `react-migration` branch. Run `npm install` (or `npm ci` with a synchronized React lockfile), `npm run build`, `npm test`, `npm run test:frontend`, and `npm audit`.

## React verification and runtime assets

Run `npm run build`, `npm test`, `npm run test:frontend`, and `npm audit`. The frontend fixture test checks 52 views and stable record keys, and fails on React key warnings. The Express server serves the locally built stylesheets, Chart.js, QR scanner, Socket.IO client and Vite bundle from the same origin. With the server running, execute `node client/tests/runtime-assets.mjs` in a second terminal to check that these assets are returned with correct content types and AI configuration is present. This is a read-only HTTP check, not a browser interaction or Gemini response test. Verify authenticated workflows separately.

## Start on Windows

1. Install Node.js 22.12+ or a supported newer LTS and choose one MongoDB option below. Extract this ZIP to a folder you can write to.
2. Double-click `setup.bat`. It installs packages, builds React and local Tailwind CSS, copies vendor scripts and Plus Jakarta Sans fonts, and creates `.env` with a random JWT secret and development account password. Internet access is needed for npm installation. Existing `.env` files are never overwritten.
3. Open `.env` in VS Code. Set `MONGODB_URI` to your actual replica-set connection string. Use the same `APP_URL` and `PORT` you will open in the browser. Do not commit `.env`.
4. Start MongoDB, then run `seed.bat` (one time). It creates Nova Auto Care and the fictional development records. The `SEED_PASSWORD` in `.env` is the password for the seeded accounts.
5. Run `start.bat`. Open **http://localhost:5000**. Keep the terminal open.

Equivalent commands:

```bash
npm install
npm run build
node server/scripts/configure.js
# Edit .env and ensure MongoDB is running
npm run seed
npm run dev
```

The Vite production build is served by Express on the existing port 5000. No separate frontend terminal or Firebase project is required. `npm run dev` builds the frontend, then starts the backend watcher; rebuild/restart after frontend edits.

### MongoDB Atlas (recommended for a simple shared demo)

Create a MongoDB Atlas cluster and a database user with read/write access to your application database. Add your current IP to the project's network access list. Copy the **Drivers** connection string and replace the password placeholder with your URL-encoded database password. Use a database name, e.g. `mongodb+srv://USER:PASSWORD@YOUR-CLUSTER.mongodb.net/queuenova?retryWrites=true&w=majority`. Keep the connection string private. Atlas availability and free-tier limits depend on your account. Do not allow unrestricted IP access simply for convenience.

### Local MongoDB

Transactions are required for concurrency protection, so **standalone MongoDB is not sufficient**. Start a local single-node replica set with MongoDB Community Server. Stop any existing MongoDB service on port 27017 first, or choose another port and update the connection string.

In PowerShell, after installing MongoDB and mongosh and adding their executables to PATH:

```powershell
New-Item -ItemType Directory -Force "$env:USERPROFILE\queuenova-mongo" | Out-Null
mongod --dbpath "$env:USERPROFILE\queuenova-mongo" --replSet rs0 --bind_ip 127.0.0.1
```

Keep that terminal running. In a second terminal, initialize once:

```powershell
mongosh --eval 'rs.initiate({_id:"rs0",members:[{_id:0,host:"127.0.0.1:27017"}]})'
mongosh --eval 'rs.status()'
```

Wait until PRIMARY. Configure `MONGODB_URI=mongodb://127.0.0.1:27017/queuenova?replicaSet=rs0`. The included `compose.yaml` is an optional Docker-based development replica set (`docker compose up -d`, then wait for primary election). Do not expose this unauthenticated development database outside your machine.

### Development credentials

| Workspace | Email | Password |
|---|---|---|
| Customer | customer@queuenova.test | value of SEED_PASSWORD in .env |
| Staff | staff@queuenova.test | same development password |
| Staff (second account) | staff2@queuenova.test | same development password |
| Admin | admin@queuenova.test | same development password |
| Other customers | customer2@queuenova.test / customer3@queuenova.test | same development password |

Select the correct workspace before sign-in. Only customer accounts can self-register. The seed script refuses to run unless NODE_ENV=development and SEED_PASSWORD is configured, and skips an already-seeded Nova Auto Care. Use a fresh database if a previous seed was interrupted; do not delete existing records without a backup. The seeded records are fictional, not real business statistics.

### Nova AI

Obtain a Google Gemini API key and choose a model that is enabled for your account and supports `generateContent` with JSON responses. Set `AI_PROVIDER=gemini`, `AI_API_KEY=...` and `AI_MODEL=...` in `.env`, then restart the server. The exact model is configurable rather than assumed to be universally available. Quotas and availability depend on the provider. No AI key is shipped. The browser calls the server, which retrieves only role/owner-scoped records, minimizes personal details, requests a response and validates any proposal before presenting a separate confirmation step. If unconfigured or unavailable, Nova AI returns a clear error and allows retry; no fake answers are substituted. Gemini is the implemented provider; other providers require an adapter.

### Email verification and invitations

For local development the setup script sets `DEV_MAIL_LOG=true`. Registration, verification resend, password reset and staff invitation links appear in the terminal, enabling local testing without SMTP. Copy only your own link into the browser. For actual email delivery set SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASSWORD and SMTP_FROM; turn off DEV_MAIL_LOG. Production requires HTTPS, strong private credentials, secure deployment and real email delivery. Authentication never automatically grants a role from the selected workspace.

## Presentation flow

1. Customer: register or use the seeded account, view garage, browse services, join a queue or book an appointment, show pass, and track token. The seeded customer already has a waiting token; cancel it if necessary or use another vehicle/customer.
2. Staff: select Switch Workspace, sign in using staff credentials, open the day's queues, call the earliest waiting token, reserve a compatible assigned bay, start and complete service. Use the QR scanner or manual code verification. Call a second token with a different available bay to show parallel processing.
3. Customer: sign in again and see the updated status, service history and notification. Two browser profiles allow simultaneous live demonstration; one profile has one session.
4. Admin: view and edit the catalog, assign staff, manage bays, publish future appointment slots, review actual database-derived analytics and export reports.
5. Nova AI: after configuring your provider, ask for token position or next appointment; try Roman Urdu. Confirm any proposed write explicitly.

Queue statuses are daily per service. Open a new day's queue in Staff if a seeded queue is from a prior date. Appointment check-in is allowed within 30 minutes before the visit and through its end time. Date/slot UI uses Pakistan time for the initial deployment. Camera access requires localhost or HTTPS and user permission.

## Project organization

`client/index.html` is the Vite HTML entry; `client/src/main.jsx` mounts React and HashRouter; `App.jsx` manages routing, authentication, Socket.IO and interaction handlers; `WorkspaceShell.jsx` provides role navigation; `core.jsx` contains reusable React components, form controls, modal/notification state and the Fetch API client; `public.jsx` contains public/auth JSX views; `workspace.jsx` contains role-specific JSX views, async data loaders and action handlers. Vite builds the client into `dist/`, served by Express. `public/css/` contains the design system and local Tailwind build. `server/models/index.js` holds schemas/indexes, `server/services/` contains security and operations, `server/routes/` exposes APIs, `server/scripts/` handles setup/seed, `server/tests/` contains test code. See `docs/` for details and verification limitations.

## Troubleshooting

- `npm` not recognized: reinstall Node.js and reopen your terminal.
- `ECONNREFUSED`/MongoServerSelectionError: start MongoDB, check Atlas network access and URI, verify replica set.
- `Transaction numbers are only allowed on a replica set member or mongos`: use the replica-set steps above; do not disable transactions.
- Login rejects account: ensure seed ran against the configured database, use correct role and password, verify account email/membership.
- 403 request origin: open the exact `APP_URL` configured in `.env`, e.g. localhost rather than 127.0.0.1.
- AI unavailable: verify model, API key, quota, internet and provider access. Never put the key in frontend code.
- Empty appointment list: publish future compatible slots in Admin. Ensure the date and vehicle type are valid.
- Missing font/chart/scanner: run `npm install` and `npm run build` again. All vendor assets are copied locally after installation.
- QR camera blocked: permit access and use HTTPS/localhost or manual entry.
- Browser opened directly as a file: use `start.bat` and the localhost URL; API operations need Express and MongoDB.

## Verification

```bash
npm test
npm run test:integration
```

The integration suite needs npm packages and `TEST_MONGODB_URI` pointing to a development replica-set MongoDB with permission to create and drop an isolated randomly named test database. Never point the integration suite at production. See `docs/VERIFICATION.md` for actual checks and unresolved items. This package is an implementation candidate, not a fully verified commercial deployment.
